require_relative "caminus"

module Caminus
  module Jekyll
    def self.entregar(json, diretorio:, fonte:, publico:)
      raise ArgumentError unless json.is_a?(String) && json.encoding == Encoding::UTF_8 &&
                                 json.valid_encoding? && !json.empty?

      # Obter caminhos reais e validar diretórios
      diretorio_real = File.realpath(diretorio)
      fonte_real = File.realpath(fonte)
      publico_real = File.realpath(publico)

      [diretorio_real, fonte_real, publico_real].each do |d|
        raise ArgumentError unless File.directory?(d)
      end

      # Comparar diretórios inteiros, inclusive aliases e variações de caixa.
      atual = diretorio_real
      loop do
        [fonte_real, publico_real].each do |base|
          raise ArgumentError if File.identical?(atual, base) ||
                                 (File::ALT_SEPARATOR && atual.casecmp?(base))
        end
        pai = File.dirname(atual)
        break if pai == atual
        atual = pai
      end

      path = File.join(diretorio_real, "caminus.json")

      # Só este retorno autoriza o chamador a entregar o arquivo do job.
      File.open(path, "wbx", 0o600) do |arquivo|
        bytes_escritos = arquivo.write(json)
        raise IOError if bytes_escritos != json.bytesize

        arquivo.flush
        arquivo.fsync
      end

      path
    end
  end
end
