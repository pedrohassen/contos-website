-- Alguns navegadores (Safari) não geram WebP; nesses casos vai JPEG.
update storage.buckets
set allowed_mime_types = array['image/webp', 'image/jpeg']
where id = 'imagens';
