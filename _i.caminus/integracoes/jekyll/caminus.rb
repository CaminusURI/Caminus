require "json"
require_relative "captura"

module Caminus
  module Jekyll
    def self.ativar(revisao:, operacao:, remover: [], &entregar)
      raise ArgumentError unless entregar.is_a?(Proc)
      raise ArgumentError unless texto?(revisao)
      raise ArgumentError unless texto?(operacao)
      raise ArgumentError unless remover.is_a?(Array)
      copia_revisao = revisao.dup
      copia_operacao = operacao.dup

      remocoes = remover.map do |item|
        raise ArgumentError unless item.is_a?(Hash) && item.size == 2 && item.key?("tipo") && item.key?("id")
        raise ArgumentError unless texto?(item["tipo"]) && texto?(item["id"])
        {
          "tipo" => item["tipo"].dup,
          "id" => item["id"].dup,
          "acao" => "remover"
        }
      end

      # A ativação só registra o hook. Cada escrita concluída fornece seu próprio inventário.
      registrar do |itens|
        saida = {
          "versao" => 1,
          "operacao" => copia_operacao,
          "revisao" => copia_revisao,
          "modo" => "inventario",
          "itens" => itens + remocoes
        }
        entregar.call(JSON.generate(saida))
      end
    end
  end
end
