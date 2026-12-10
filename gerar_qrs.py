"""Gera as 30 etiquetas PNG individuais (nome-01..uso-10) usando a URL pública HTTPS definitiva."""
import argparse
import json
import pathlib
import re
import urllib.parse
import qrcode


def main():
    parser = argparse.ArgumentParser(description='Gera os 30 QR Codes do projeto Quem Sou Eu? em Libras.')
    parser.add_argument('url', help='Endereço público HTTPS da página inicial (sem localhost)')
    args = parser.parse_args()

    parsed = urllib.parse.urlsplit(args.url)
    host = (parsed.hostname or '').lower()
    if parsed.scheme != 'https' or not parsed.netloc or host in ('localhost', '127.0.0.1', '::1'):
        parser.error('Informe uma URL HTTPS pública válida (não utilize localhost).')

    root = pathlib.Path(__file__).resolve().parent
    raw = (root / 'videos.js').read_text(encoding='utf-8')
    match = re.search(r'window\.CARTOES\s*=\s*(\[[\s\S]*?\]);', raw)
    if not match:
        raise RuntimeError('Não foi possível localizar window.CARTOES em videos.js')

    rows = json.loads(match.group(1))
    out = root / 'qr_codes'
    out.mkdir(exist_ok=True)

    count = 0
    for card in rows:
        for group in ('nome', 'descricao', 'uso'):
            code = f"{group}-{card['id']}"
            link = urllib.parse.urlunsplit((
                parsed.scheme,
                parsed.netloc,
                parsed.path,
                urllib.parse.urlencode({'video': code}),
                '',
            ))
            qr = qrcode.QRCode(
                error_correction=qrcode.constants.ERROR_CORRECT_M,
                box_size=12,
                border=4,
            )
            qr.add_data(link)
            qr.make(fit=True)
            img = qr.make_image(fill_color='black', back_color='white')
            img.save(out / f'{code}.png')
            count += 1

    print(f'{count} QR Codes salvos em {out}')


if __name__ == '__main__':
    main()
