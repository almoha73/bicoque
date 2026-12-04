#!/usr/bin/env python3
import os
import shutil
from PIL import Image, ImageOps

BACKUP_ROOT = "backups/uploads"
MAX_SIZE = 1600
QUALITY = 78
SUPPORTED_EXTS = ('.jpg', '.jpeg', '.png')
THUMBS_DIR = "thumbs"      # sous-dossier de public/uploads
THUMB_SIZE = 600
THUMB_QUALITY = 70
SKIP_DIRS = {"audio", THUMBS_DIR}


def optimize_to_webp(input_path, output_path, max_size=MAX_SIZE, quality=QUALITY):
    """Convertit et optimise une image en WebP en respectant son orientation EXIF"""
    try:
        original_size = os.path.getsize(input_path)
        with Image.open(input_path) as img:
            img = ImageOps.exif_transpose(img)
            has_alpha = img.mode in ('RGBA', 'LA') or (
                img.mode == 'P' and 'transparency' in img.info
            )
            img = img.convert('RGBA' if has_alpha else 'RGB')

            if max(img.width, img.height) > max_size:
                img.thumbnail((max_size, max_size), Image.LANCZOS)

            img.save(output_path, 'WEBP', quality=quality, method=4)

        optimized_size = os.path.getsize(output_path)
        reduction = ((original_size - optimized_size) / original_size) * 100
        print(
            f"✅ {os.path.basename(input_path)} → {os.path.basename(output_path)}: "
            f"{original_size // 1024}KB → {optimized_size // 1024}KB (-{reduction:.1f}%)"
        )
        return True
    except Exception as e:
        print(f"❌ Erreur avec {input_path}: {e}")
        return False


def optimize_folder(folder_path, uploads_dir):
    """Convertit en WebP toutes les nouvelles images JPEG/PNG d'un dossier"""
    rel_path = os.path.relpath(folder_path, uploads_dir)
    backup_folder = os.path.join(BACKUP_ROOT, rel_path)

    for filename in sorted(os.listdir(folder_path)):
        base, ext = os.path.splitext(filename)
        if ext.lower() not in SUPPORTED_EXTS:
            continue

        os.makedirs(backup_folder, exist_ok=True)
        input_path = os.path.join(folder_path, filename)
        backup_path = os.path.join(backup_folder, filename)
        output_path = os.path.join(folder_path, base + '.webp')

        if not os.path.exists(backup_path):
            shutil.copy2(input_path, backup_path)

        if optimize_to_webp(input_path, output_path) and os.path.getsize(output_path) > 0:
            os.remove(input_path)


def make_thumbnails(uploads_dir):
    """Crée une vignette légère (600 px max) pour chaque image WebP qui n'en a pas encore.
    Les vignettes sont rangées dans public/uploads/thumbs/ avec la même arborescence."""
    thumbs_root = os.path.join(uploads_dir, THUMBS_DIR)
    count = 0
    for root, dirs, files in os.walk(uploads_dir):
        if root == uploads_dir:
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        dirs[:] = [d for d in dirs if not d.endswith("_backup")]
        for filename in files:
            if not filename.lower().endswith('.webp'):
                continue
            src = os.path.join(root, filename)
            dst = os.path.join(thumbs_root, os.path.relpath(src, uploads_dir))
            if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            try:
                with Image.open(src) as img:
                    img.seek(0)  # première image si animée
                    img = img.convert('RGBA' if img.mode in ('RGBA', 'LA') else 'RGB')
                    img.thumbnail((THUMB_SIZE, THUMB_SIZE), Image.LANCZOS)
                    img.save(dst, 'WEBP', quality=THUMB_QUALITY, method=4)
                count += 1
            except Exception as e:
                print(f"❌ Vignette impossible pour {src}: {e}")
    print(f"🖼️  {count} vignette(s) créée(s)")


if __name__ == "__main__":
    uploads_dir = "public/uploads"

    if os.path.exists(uploads_dir):
        for root, dirs, _ in os.walk(uploads_dir):
            if root == uploads_dir:
                dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            dirs[:] = [d for d in dirs if not d.endswith("_backup")]
            if root != uploads_dir:
                optimize_folder(root, uploads_dir)
        make_thumbnails(uploads_dir)
    else:
        print(f"❌ Dossier {uploads_dir} introuvable")

    print("\n🎉 Optimisation WebP terminée !")
