require_relative "inventario"

module Caminus
  module Jekyll
    def self.registrar(&receber)
      raise ArgumentError unless receber.is_a?(Proc)

      ::Jekyll::Hooks.register :site, :post_write do |site|
        publicados = []
        object_ids = {}

        # Processa site.pages como tipo "pagina"
        site.pages.each do |doc|
          next unless doc.write? && [".html", ".htm"].include?(doc.output_ext)
          next if object_ids.key?(doc.object_id)
          object_ids[doc.object_id] = true
          raise ArgumentError unless File.file?(doc.destination(site.dest))
          # Renomear um arquivo não cria outra entidade. Sem ID nativo estável,
          # exigir caminus.id ou exclusão explícita do inventário (caminus: false).
          publicados << ["pagina", nil, doc]
        end

        # Processa site.docs_to_write filtrando apenas objetos Jekyll::Document
        site.docs_to_write.each do |doc|
          next unless doc.is_a?(::Jekyll::Document)
          next unless doc.write? && [".html", ".htm"].include?(doc.output_ext)
          next if object_ids.key?(doc.object_id)
          object_ids[doc.object_id] = true
          raise ArgumentError unless File.file?(doc.destination(site.dest))

          label = doc.collection.label
          tipo = if label == "posts"
            "post"
          else
            "colecao:#{label}"
          end
          publicados << [tipo, nil, doc]
        end

        itens = Caminus::Jekyll.inventario(publicados, site.config.fetch("url"), site.config.fetch("baseurl", ""))
        receber.call(itens)
      end
    end
  end
end
