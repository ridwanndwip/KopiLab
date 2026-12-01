# Kopi Lab – Tracking Plan (revisi dari CoffeeLab_Implementation.xlsx)

Semua event: `dataLayer.push({ event: 'general_event', event_name: '<nama>', ...param })`.
Parameter yang ikut di SEMUA event: `page_title`, `page_path` (path bersih, tanpa base path deploy).
Setiap push mereset semua key parameter ke `undefined` agar nilai event lama tidak terbawa (lihat `src/lib/dl.js`).

| # | event_name | Kapan | Parameter tambahan | Lokasi kode |
|---|---|---|---|---|
| 1 | `spa_page_view` | Setiap pindah halaman | `page_type`, `page_location`, `page_referrer` | `usePage` (semua halaman) |
| 2a | `click_content_homepage` | Klik kartu konten di Beranda | `event_label`, `content_id`, `content_name`, `content_type`, `content_position` (1..n) | `Card.jsx` (hanya `from="home_random"`) |
| 2b | `click_link_banner_homepage` | Klik tombol hero/banner Beranda | `click_name` (Mulai membaca / Main game), `content_position` (1/2) | `Home.jsx` |
| 3a | `page_reached_regular_content` | Halaman Artikel/Video terbuka | `event_label`, `content_id`, `content_name`, `content_type` (Artikel/Video) | `Content.jsx` |
| 3b | `scroll_depth` | Scroll artikel 25/50/75/100% (1x per threshold) | + `content_progress` ("25%".."100%") | `useScrollDepth` |
| 3c | `video_tracking` | Video YouTube pertama kali diputar | konten standar (`content_type`=Video) | `useYouTubePlay` |
| 4a | `page_reached_simple_engagement` | Halaman Carousel/Kirim Tulisan/Foto/Audio/Puzzle terbuka | konten standar | `Simple.jsx` |
| 4b | `page_reached_finished_simple_engagement` | Puzzle selesai | konten standar | `Puzzle` |
| 4c | `carousel_tracking` | Pindah slide | + `content_progress` (`start`, `swipe_2`.., `swipe_end`) | `Carousel` |
| 4d | `clicked_submit_submission` | Klik tombol Kirim | konten standar | `Submission` |
| 4e | `page_reached_success_submit` | Halaman thank_you (hanya jika datang dari form) | konten standar | `SubmissionThankYou` |
| 5a | `page_reached_game_engagement` | Halaman game terbuka | konten standar (`content_type`=Game) | `Games.jsx` |
| 5b | `page_reached_finished_game_engagement` | Game selesai (waktu habis / semua pasangan / tebakan benar) | konten standar | `Games.jsx` |
| 6a | `page_reached_quiz_engagement` | Halaman quiz terbuka | konten standar (`content_type`=Quiz) | `Quiz.jsx` |
| 6b | `page_reached_finished_quiz_engagement` | Quiz selesai (layar skor) | konten standar | `Quiz.jsx` |

Konten standar = `event_label` ("{content_type} - {content_name}"), `content_id` (slug), `content_name`, `content_type`.
Data form (nama, email, kota, tulisan) TIDAK PERNAH dikirim ke dataLayer.

## Custom dimension GA4 (scope: Event) yang perlu didaftarkan
`content_id`, `content_name`, `content_type`, `content_position`, `content_progress`, `click_name`, `page_type`, `event_label`.
