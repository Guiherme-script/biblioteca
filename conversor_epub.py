"""
CONVERSOR AUTOMÁTICO PDF → EPUB
Monitora a pasta e converte novos PDFs automaticamente.

Como usar:
  1. Instale o Calibre: https://calibre-ebook.com/download
  2. Execute este script (ou use o arquivo .bat na pasta raiz)
  3. Mantenha a janela aberta — ela fica monitorando a pasta a cada 30 segundos

Dependências: apenas Python padrão + Calibre instalado
"""

import os
import sys
import time
import subprocess

# ============================================
# CONFIGURAÇÃO
# Pasta onde estão os PDFs (pai desta pasta)
PASTA = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA_EPUB = os.path.join(PASTA, "EPUBs")
INTERVALO_VERIFICACAO = 30  # segundos entre verificações
# ============================================


def verificar_calibre():
    """Verifica se o Calibre está instalado e retorna o caminho do executável."""
    alternativas = [
        r"C:\Program Files\Calibre2\ebook-convert.exe",
        r"C:\Program Files (x86)\Calibre2\ebook-convert.exe",
        os.path.expanduser(r"~\AppData\Local\Programs\Calibre2\ebook-convert.exe"),
    ]
    for alt in alternativas:
        if os.path.exists(alt):
            return alt
    # Tenta no PATH do sistema
    try:
        result = subprocess.run(["ebook-convert", "--version"], capture_output=True)
        if result.returncode == 0:
            return "ebook-convert"
    except FileNotFoundError:
        pass
    return None


def converter_pdf_para_epub(pdf_path, epub_path, calibre_exe):
    """Converte um PDF para EPUB usando o Calibre."""
    nome = os.path.basename(pdf_path)
    print(f"\n  ➤ Convertendo: {nome}")
    print(f"    Isso pode levar alguns minutos...")

    cmd = [
        calibre_exe,
        pdf_path,
        epub_path,
        "--output-profile", "tablet",
        "--enable-heuristics",
        "--insert-blank-line",
        "--chapter-mark", "pagebreak",
    ]

    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if result.returncode == 0:
            print(f"    ✅ Concluído: {os.path.basename(epub_path)}")
            return True
        else:
            print(f"    ⚠ Erro na conversão: {result.stderr[:200]}")
            return False
    except subprocess.TimeoutExpired:
        print(f"    ⚠ Tempo esgotado (5 min) para: {nome}")
        return False
    except Exception as e:
        print(f"    ⚠ Erro: {e}")
        return False


def obter_pdfs_convertidos():
    """Retorna conjunto de nomes (sem extensão) de PDFs já convertidos."""
    convertidos = set()
    if os.path.exists(PASTA_EPUB):
        for f in os.listdir(PASTA_EPUB):
            if f.lower().endswith('.epub'):
                convertidos.add(os.path.splitext(f)[0])
    return convertidos


def verificar_e_converter(calibre_exe):
    """Procura novos PDFs e converte os que ainda não têm EPUB."""
    os.makedirs(PASTA_EPUB, exist_ok=True)
    convertidos = obter_pdfs_convertidos()
    novos = []

    for arquivo in os.listdir(PASTA):
        if arquivo.lower().endswith('.pdf'):
            nome_sem_ext = os.path.splitext(arquivo)[0]
            if nome_sem_ext not in convertidos:
                novos.append(arquivo)

    if novos:
        print(f"\n📚 {len(novos)} novo(s) PDF(s) encontrado(s) para converter:")
        for nome in novos:
            print(f"   • {nome}")
        for arquivo in novos:
            pdf_path = os.path.join(PASTA, arquivo)
            nome_sem_ext = os.path.splitext(arquivo)[0]
            epub_path = os.path.join(PASTA_EPUB, nome_sem_ext + ".epub")
            converter_pdf_para_epub(pdf_path, epub_path, calibre_exe)
    else:
        print(f"  ✓ Nenhum PDF novo encontrado. ({time.strftime('%H:%M:%S')})")


def main():
    print("=" * 50)
    print("  CONVERSOR AUTOMÁTICO PDF → EPUB")
    print("=" * 50)

    print("\n🔍 Verificando instalação do Calibre...")
    calibre = verificar_calibre()

    if not calibre:
        print("""
  ❌ CALIBRE NÃO ENCONTRADO!

  O Calibre é necessário para converter PDFs em EPUB.

  Para instalar:
  1. Acesse: https://calibre-ebook.com/download
  2. Baixe e instale o Calibre para Windows
  3. Execute este script novamente
        """)
        input("Pressione ENTER para fechar...")
        sys.exit(1)

    print(f"  ✅ Calibre encontrado: {calibre}")
    print()
    print("=" * 50)
    print("  MONITORAMENTO ATIVO")
    print(f"  Pasta monitorada: {PASTA}")
    print(f"  EPUBs salvos em:  {PASTA_EPUB}")
    print(f"  Intervalo: a cada {INTERVALO_VERIFICACAO}s")
    print("  Pressione Ctrl+C para parar")
    print("=" * 50)

    # Primeira verificação imediata
    print("\n🔍 Verificação inicial...")
    verificar_e_converter(calibre)

    try:
        while True:
            time.sleep(INTERVALO_VERIFICACAO)
            verificar_e_converter(calibre)
    except KeyboardInterrupt:
        print("\n\n  Monitoramento encerrado.")


if __name__ == "__main__":
    main()
