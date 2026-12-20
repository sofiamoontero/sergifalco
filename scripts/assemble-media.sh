#!/bin/sh
set -eu

for film in mr-banana riverland daddy-evil; do
  cat media-parts/"$film".part-* > "dist/media/$film.mp4"
done

cp media-parts/daddy-evil-preview.mp4 media-parts/daddy-evil-poster.jpg dist/media/

mkdir -p dist/media/originales
cat media-parts/release-1oPjBoUa5JPDWeYF7NLKdWXGSsliVVVFm.jpg.part-* > dist/media/originales/mr-banana-cartel-horizontal-con-laureles00000000.jpg
cat media-parts/release-1fWs7rMRDBEz2NFsBQVhesS4WjVdaJk0j.jpg.part-* > dist/media/originales/mr-banana-cartel-vertical-con-laurelesio00086161.jpg
cat media-parts/release-1VYndeq_UNAKl5Q78SnIP7ncd0KnxA6I8.png.part-* > dist/media/originales/riverland-stills-docu-riv-2k24-00001726.png
cat media-parts/release-1EyYEajHbYxl_nSqL8wyTt7jHynmWZ_76.png.part-* > dist/media/originales/riverland-still-2-00007506.png
cat media-parts/release-1n0WjQT9s0p7n3wawjBFqEadXHZqwkS3K.png.part-* > dist/media/originales/riverland-still-1-00006723.png
cat media-parts/release-1PNo3_djrkU8yDFVqibizpKMdGRkw2DOc.jpg.part-* > dist/media/originales/sombra-still-7.jpg00090478.jpg
cat media-parts/release-1pDTHZ_3VSzEwlR_ilT9K91E7lMIjljCm.jpg.part-* > dist/media/originales/sombra-still-3.jpg00088858.jpg
cat media-parts/release-1OHVjIKjyxjA_2Q6TxcJRrzYUq2lkfCNK.jpg.part-* > dist/media/originales/sombra-still-2.jpg00088409.jpg
cat media-parts/release-1nUXar1DU3seFWOLsPekhCA7lGAycq-zZ.jpg.part-* > dist/media/originales/sombra-still-1.jpg00088098.jpg
cat media-parts/release-1JdJRqsB0AV_PRRWh-jI3JzKytsHLxGVj.png.part-* > dist/media/originales/mr-banana-frame-5-00097451.png
cat media-parts/release-1CwV5t5ewXAvH0IFyAM4o1pQMAgkptMop.png.part-* > dist/media/originales/mr-banana-frame-1-00089683.png
cat media-parts/release-14XEg_8bqLeSLv_xCnHKMi7UCWp6gBKu2.png.part-* > dist/media/originales/daddy-evil-portadagon-daddy2.png
cat media-parts/release-1Hk2hQeRWV-loA84rsSULhtH7mW8dJ_UW.png.part-* > dist/media/originales/daddy-evil-still-4-00360926.png
cat media-parts/release-1Dyj1ixs4pBxPe5YmTuW-NGX7y0x1QZlD.png.part-* > dist/media/originales/daddy-evil-still-1-00360394.png
cat media-parts/release-a-sombra-da-ria-framed-1080.mp4.part-* > dist/media/a-sombra-da-ria-framed-1080.mp4
cat media-parts/release-vaya-show-1080.mp4.part-* > dist/media/vaya-show-1080.mp4
cat media-parts/release-vaya-show-preview-1080.mp4.part-* > dist/media/vaya-show-preview-1080.mp4
cat media-parts/release-1nms1VT_ISXd4iyNLPHA4qmCa_PW5QaTv.png.part-* > dist/media/originales/mr-banana-frame-4-00094816.png
cat media-parts/release-1nFaYYERmXxukyz6hNqslJDVL3oKP6zTn.png.part-* > dist/media/originales/daddy-evil-still-2-00361666.png
cat media-parts/riverland-still-00008922.png.part-* > dist/media/originales/riverland-stills-docu-riv-2k24-00008922.png

cat media-parts/release-riverland-1080.mp4.part-* > dist/media/riverland-1080.mp4
