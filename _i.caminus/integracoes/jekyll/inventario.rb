module Caminus
  module Jekyll
    # Mesmos espaços de borda de String.trim no núcleo JavaScript.
    def self.texto?(valor)
      valor.is_a?(String) && !valor.empty? &&
        !valor.match?(/\A[\p{Z}\t-\r\uFEFF]|[\p{Z}\t-\r\uFEFF]\z/u)
    end
    private_class_method :texto?

    # O chamador já conferiu a origem e filtrou as saídas publicadas.
    def self.inventario(publicados, url, baseurl)
      raise ArgumentError unless publicados.is_a?(Array) && texto?(url) && baseurl.is_a?(String)
      raise ArgumentError unless baseurl.empty? || (baseurl.start_with?("/") && !baseurl.include?("//"))
      base = url.delete_suffix("/") + baseurl.delete_suffix("/")

      resultado = []

      publicados.each do |entrada|
        raise ArgumentError unless entrada.is_a?(Array) && entrada.size == 3
        tipo, id_padrao, doc = entrada
        raise ArgumentError unless doc.respond_to?(:data) && doc.respond_to?(:url)

        dados = doc.data
        raise ArgumentError unless dados.is_a?(Hash)

        # Processa caminus
        caminus = dados.fetch("caminus", true)
        case caminus
        when false
          next
        when true
          config = {}
        when Hash
          raise ArgumentError unless caminus.keys.all? { |k| ["id", "caminho"].include?(k) }
          config = caminus
        else
          raise ArgumentError
        end

        id = config.fetch("id", id_padrao)
        raise ArgumentError unless texto?(id) && texto?(tipo)
        raise ArgumentError if config.key?("caminho") && !texto?(config["caminho"])

        doc_url = doc.url
        raise ArgumentError unless texto?(doc_url) && doc_url.start_with?("/") && !doc_url.start_with?("//")

        item = {
          "tipo" => tipo,
          "id" => id,
          "acao" => "sincronizar",
          "destino" => base + doc_url
        }

        item["caminho"] = config["caminho"] if config.key?("caminho")

        resultado << item
      end

      resultado
    end
  end
end
