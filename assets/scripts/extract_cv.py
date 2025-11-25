from PyPDF2 import PdfReader
import sys

pdf_path = r"./assets/files/CV-Federico-Retamal.pdf"
output_path = r"./assets/files/CV-Federico-Retamal.txt"

try:
    reader = PdfReader(pdf_path)
    text_parts = []
    for page in reader.pages:
        text = page.extract_text()
        if text:
            text_parts.append(text)
    full = "\n\n".join(text_parts)
    with open(output_path, "w", encoding="utf-8") as f:
        f.write(full)
    print(f"OK: extracted to {output_path}")
except Exception as e:
    print("ERROR:", e)
    sys.exit(1)
