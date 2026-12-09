"""Gera arquivos ZIP portáveis e confere cada membro antes de entregar a saída."""
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def git(*args):
    return subprocess.check_output(["git", *args])


def documentos(versao, revisao):
    if not re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)", versao):
        raise ValueError("Versão estável inválida")
    sha = git("rev-parse", "--verify", revisao + "^{commit}").decode().strip()
    nomes = ["LICENSE.md", "README.md", "RCF.md"]
    for raiz in ["_i.rcf", "_i.caminus/docs"]:
        caminhos = git("ls-tree", "-r", "--name-only", "-z", sha, "--", raiz).decode().split("\0")
        markdown = sorted(p for p in caminhos if p.endswith(".md"))
        if not markdown:
            raise ValueError("Documentação ausente em " + raiz)
        nomes.extend(markdown)
    arquivos = {nome: git("show", sha + ":" + nome) for nome in nomes}
    arquivos["VERSION"] = (versao + "\n").encode()
    return arquivos


def escrever(saida, arquivos):
    if saida.suffix != ".zip" or not arquivos:
        raise ValueError("Informe o arquivo .zip de saída")
    with ZipFile(saida, "x") as zipado:
        for nome, dados in sorted(arquivos.items()):
            info = ZipInfo(nome, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            zipado.writestr(info, dados, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(saida) as zipado:
        if zipado.namelist() != sorted(arquivos) or any(zipado.read(n) != d for n, d in arquivos.items()):
            raise ValueError("Divergência no conteúdo extraído")


if __name__ == "__main__":
    modo, saida, *args = sys.argv[1:]
    if modo == "docs" and len(args) == 2:
        conteudo = documentos(*args)
    elif modo == "produto" and len(args) >= 2:
        raiz, *nomes = args
        conteudo = {nome: (Path(raiz) / nome).read_bytes() for nome in nomes}
    else:
        raise ValueError("Modo ou argumentos inválidos")
    escrever(Path(saida), conteudo)
