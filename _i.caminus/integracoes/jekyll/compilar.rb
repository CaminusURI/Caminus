# Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../../LICENSE.md)
# https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
require "jekyll"
require_relative "links"
require_relative "entrega"

module Caminus
  module Jekyll
    def self.compilar(site, ambiente)
      # Extrair e validar variáveis de ambiente obrigatórias
      sha = ambiente.fetch("GITHUB_SHA") { raise ArgumentError, "GITHUB_SHA ausente" }
      run_id = ambiente.fetch("GITHUB_RUN_ID") { raise ArgumentError, "GITHUB_RUN_ID ausente" }
      diretorio = ambiente.fetch("CAMINUS_DIRETORIO") { raise ArgumentError, "CAMINUS_DIRETORIO ausente" }

      # O executor ainda precisa autenticar a procedência do artefato.
      raise ArgumentError unless sha.is_a?(String) && sha.match?(/\A[0-9a-f]{40}\z/)
      raise ArgumentError unless run_id.is_a?(String) && run_id.match?(/\A[1-9][0-9]*\z/)
      raise ArgumentError unless texto?(diretorio) && !diretorio.include?("\0")

      # Extrair configuração do Jekyll sob chave "caminus"
      config = site.config.fetch("caminus", {})
      raise ArgumentError unless config.is_a?(Hash) && config.keys.all? { |k| %w[remover links].include?(k) }
      registrar_links if config.key?("links")

      # Um processo por build. Só entregar depois que todos os hooks terminarem.
      lotes = []
      ativar(revisao: sha, operacao: run_id, remover: config.fetch("remover", [])) do |json|
        lotes << json
      end

      site.process
      raise ArgumentError unless lotes.length == 1

      entregar(lotes.first, diretorio: diretorio, fonte: site.source, publico: site.dest)
    end
  end
end

# Execução apenas quando chamado como script principal
if $PROGRAM_NAME == __FILE__
  Caminus::Jekyll.compilar(::Jekyll::Site.new(::Jekyll.configuration({})), ENV)
end
