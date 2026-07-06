import logging

logger = logging.getLogger("app.services.report_analysis")


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract text from a PDF.

    Uses:
        1. PyMuPDF (fitz)
        2. pdfplumber (fallback)

    Returns:
        Extracted text or an empty string.
    """

    print("\n" + "=" * 70)
    print("📄 PDF TEXT EXTRACTION STARTED")
    print("File:", file_path)
    print("=" * 70)

    text_content = []

    # ----------------------------------------------------
    # Try PyMuPDF
    # ----------------------------------------------------
    try:
        import fitz

        logger.info("Using PyMuPDF...")

        doc = fitz.open(file_path)

        print(f"Number of pages: {len(doc)}")

        for page_number, page in enumerate(doc, start=1):

            page_text = page.get_text()

            print("-" * 60)
            print(f"PAGE {page_number}")
            print(f"Characters extracted: {len(page_text)}")

            if page_text:
                preview = page_text[:200].replace("\n", " ")
                print("Preview:")
                print(preview)

                text_content.append(page_text)
            else:
                print("⚠ No text found on this page.")

        doc.close()

        extracted_text = "\n".join(text_content).strip()

        print("\nTOTAL CHARACTERS:", len(extracted_text))

        if extracted_text:
            print("✅ PyMuPDF extraction successful.")
            print("=" * 70)
            return extracted_text

        print("⚠ PyMuPDF returned empty text.")
        print("Trying pdfplumber...\n")

    except ImportError:
        print("❌ PyMuPDF is not installed.")

    except Exception as e:
        print("❌ PyMuPDF Exception:")
        print(str(e))

    # ----------------------------------------------------
    # Fallback: pdfplumber
    # ----------------------------------------------------
    try:
        import pdfplumber

        logger.info("Using pdfplumber...")

        text_content = []

        with pdfplumber.open(file_path) as pdf:

            print(f"Number of pages: {len(pdf.pages)}")

            for page_number, page in enumerate(pdf.pages, start=1):

                page_text = page.extract_text()

                print("-" * 60)
                print(f"PAGE {page_number}")

                if page_text:
                    print(f"Characters extracted: {len(page_text)}")

                    preview = page_text[:200].replace("\n", " ")
                    print("Preview:")
                    print(preview)

                    text_content.append(page_text)

                else:
                    print("⚠ No text found on this page.")

        extracted_text = "\n".join(text_content).strip()

        print("\nTOTAL CHARACTERS:", len(extracted_text))

        if extracted_text:
            print("✅ pdfplumber extraction successful.")
            print("=" * 70)
            return extracted_text

        print("⚠ pdfplumber also returned empty text.")

    except ImportError:
        print("❌ pdfplumber is not installed.")

    except Exception as e:
        print("❌ pdfplumber Exception:")
        print(str(e))

    print("=" * 70)
    print("❌ NO TEXT COULD BE EXTRACTED FROM THE PDF")
    print("=" * 70)

    return ""