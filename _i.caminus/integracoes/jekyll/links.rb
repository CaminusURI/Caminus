# Caminus · JeanCarloEM (https://www.jeancarloem.com) · MPL 2.0 (../../../LICENSE.md)
# https://github.com/CaminusURI/Caminus · _i.rcf/operacao/integracoes.md
require "open3"
require "json"

module Caminus
  module Jekyll
    # Consulta a projeção de um único site. A camada comum já validou rotas e origens.
    class Links
      # Processa em lote antes do Liquid, sem acesso à rede ou estado entre sites.
      def initialize(config)
        modulo = File.expand_path("links.mjs", __dir__)
        modulo = File.expand_path("../links-cli.ts", __dir__) unless File.file?(modulo)
        saida, _, status = Open3.capture3("node", modulo, stdin_data: JSON.generate(config))
        raise ArgumentError, "Configuração ou mapa de links do Caminus inválido" unless status.success?

        mapa = JSON.parse(saida)
        @principal = mapa.fetch("principal")
        @dominios = mapa.fetch("dominios")
        @itens = mapa.fetch("itens").to_h { |item| [[item.fetch("tipo"), item.fetch("id")], item] }
      end

      # Preserva o prefixo e a caixa do código alocado.
      def codigo(id, tipo = "pagina")
        item(id, tipo)&.fetch("codigo")
      end

      # Nenhum fallback para o domínio do site editorial.
      def url(id, tipo = "pagina", dominio = @principal)
        unless dominio.is_a?(String) && dominio.ascii_only? && @dominios.include?(dominio.downcase)
          raise ArgumentError, "Domínio curto não autorizado"
        end
        item(id, tipo)&.dig("urls", dominio.downcase)
      end

      private

      # Identificadores ausentes ou malformados não representam um cadastro novo.
      def item(id, tipo)
        raise ArgumentError unless [id, tipo].all? { |s| s.is_a?(String) && !s.empty? && s.strip == s }
        @itens[[tipo, id]]
      end
    end

    # Os filtros usam o site do contexto Liquid em cada chamada.
    module Filtros
      def caminus_codigo(id, tipo = "pagina")
        @context.registers[:site].caminus_links&.codigo(id, tipo)
      end

      def caminus_url(id, tipo = "pagina", *dominio)
        @context.registers[:site].caminus_links&.url(id, tipo, *dominio)
      end
    end

    # Instalar uma vez, inclusive em builds normais que não enviam inventário.
    def self.registrar_links
      return if @links_registrados

      ::Liquid::Template.register_filter(Filtros)
      ::Jekyll::Hooks.register :site, :pre_render do |site, _payload|
        config = site.config.fetch("caminus", {})
        links = if config.key?("links")
          dados = config.fetch("links")
          raise ArgumentError unless dados.is_a?(Hash) && dados.keys.sort == %w[dominios principal]
          Links.new(dados.merge("itens" => site.data.fetch("caminus_links", [])))
        end
        site.define_singleton_method(:caminus_links) { links }
      end
      @links_registrados = true
    end
  end
end
