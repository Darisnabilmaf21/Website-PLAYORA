/**
 * Add public beta content to an already-migrated PLAYORA database.
 * Idempotent: rerunning this script updates only rows carrying these fixed IDs.
 * Creates an inactive editorial identity because Article.authorId is required.
 */
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const ids = {
  editor: "00000000-0000-4000-8000-000000000099",
  pc: "10000000-0000-4000-8000-000000000001",
  ps5: "10000000-0000-4000-8000-000000000002",
  xbox: "10000000-0000-4000-8000-000000000003",
  switch: "10000000-0000-4000-8000-000000000004",
  mobile: "10000000-0000-4000-8000-000000000005",
  mlbb: "20000000-0000-4000-8000-000000000001",
  valorant: "20000000-0000-4000-8000-000000000002",
  genshin: "20000000-0000-4000-8000-000000000003",
  fc: "20000000-0000-4000-8000-000000000004",
  zelda: "20000000-0000-4000-8000-000000000005",
  elden: "20000000-0000-4000-8000-000000000006",
  tournament: "60000000-0000-4000-8000-000000000002",
};

const platforms = [
  { id: ids.pc, name: "PC" },
  { id: ids.ps5, name: "PlayStation 5" },
  { id: ids.xbox, name: "Xbox Series X|S" },
  { id: ids.switch, name: "Nintendo Switch" },
  { id: ids.mobile, name: "Mobile" },
];

const games = [
  { id: ids.mlbb, title: "Mobile Legends: Bang Bang", slug: "mobile-legends-bang-bang", genre: "MOBA", developer: "Moonton", publisher: "Moonton", releaseDate: "2016-07-14", popular: true, platforms: [ids.mobile], description: "Game MOBA mobile 5 lawan 5 yang mempertemukan dua tim untuk menghancurkan basis lawan. Populer di kalangan pemain Indonesia dengan ekosistem kompetitif yang besar." },
  { id: ids.valorant, title: "Valorant", slug: "valorant", genre: "FPS", developer: "Riot Games", publisher: "Riot Games", releaseDate: "2020-06-02", popular: true, platforms: [ids.pc], description: "Penembak taktis 5 lawan 5 berbasis agen dengan kemampuan unik. Menekankan kerja sama tim, penguasaan peta, dan akurasi mekanik." },
  { id: ids.genshin, title: "Genshin Impact", slug: "genshin-impact", genre: "Action RPG", developer: "HoYoverse", publisher: "HoYoverse", releaseDate: "2020-09-28", popular: true, platforms: [ids.pc, ids.ps5, ids.mobile], description: "RPG dunia terbuka dengan sistem elemen dan eksplorasi luas di dunia Teyvat. Mendukung lintas platform dan pembaruan konten berkala." },
  { id: ids.fc, title: "EA SPORTS FC 26", slug: "ea-sports-fc-26", genre: "Sports", developer: "EA Vancouver", publisher: "EA Sports", releaseDate: "2025-09-26", popular: false, platforms: [ids.pc, ids.ps5, ids.xbox], description: "Simulasi sepak bola dengan mode karier, ultimate team, dan pertandingan daring. Menyediakan liga serta klub dari berbagai negara." },
  { id: ids.zelda, title: "The Legend of Zelda: Tears of the Kingdom", slug: "zelda-tears-of-the-kingdom", genre: "Adventure", developer: "Nintendo EPD", publisher: "Nintendo", releaseDate: "2023-05-12", popular: false, platforms: [ids.switch], description: "Petualangan dunia terbuka dengan kemampuan merakit benda dan eksplorasi langit serta bawah tanah Hyrule." },
  { id: ids.elden, title: "Elden Ring", slug: "elden-ring", genre: "Action RPG", developer: "FromSoftware", publisher: "Bandai Namco", releaseDate: "2022-02-25", popular: true, platforms: [ids.pc, ids.ps5, ids.xbox], description: "Action RPG dunia terbuka dengan pertarungan menantang, eksplorasi bebas, dan narasi yang disampaikan melalui lingkungan." },
];

const articles = [
  { id: "30000000-0000-4000-8000-000000000001", title: "Jadwal Turnamen Esports Nasional Kuartal Pertama 2027", slug: "jadwal-turnamen-esports-nasional-kuartal-pertama-2027", category: "NEWS", gameId: ids.mlbb, excerpt: "Rangkaian turnamen esports nasional kuartal pertama 2027 dan cara mengikuti informasi dari penyelenggara.", content: "Artikel contoh PLAYORA untuk menampilkan format berita dan direktori turnamen. Periksa kanal resmi penyelenggara untuk tanggal, lokasi, dan ketentuan terbaru. Pendaftaran peserta dilakukan langsung melalui penyelenggara, bukan melalui PLAYORA." },
  { id: "30000000-0000-4000-8000-000000000002", title: "Pembaruan Musim Baru Mobile Legends: Apa yang Perlu Diperhatikan?", slug: "pembaruan-musim-baru-mobile-legends", category: "UPDATE", gameId: ids.mlbb, excerpt: "Cara membaca catatan pembaruan, penyesuaian hero, item, dan perubahan peta.", content: "Artikel contoh PLAYORA. Setelah pembaruan, baca catatan resmi permainan dan uji perubahan pada mode latihan. Sesuaikan pilihan hero serta item dengan komposisi tim dan tujuan pertandingan." },
  { id: "30000000-0000-4000-8000-000000000003", title: "Lima Tips Meningkatkan Akurasi Aim di Valorant", slug: "lima-tips-meningkatkan-akurasi-aim-valorant", category: "TIPS", gameId: ids.valorant, excerpt: "Latihan rutin, sensitivitas konsisten, dan crosshair placement membantu meningkatkan akurasi.", content: "Tetapkan sensitivitas yang nyaman dan hindari mengubahnya setiap sesi. Lakukan latihan singkat secara rutin, fokus pada crosshair placement, lalu evaluasi rekaman permainan untuk mengenali kebiasaan yang perlu diperbaiki." },
  { id: "30000000-0000-4000-8000-000000000004", title: "Panduan Memulai Genshin Impact untuk Pemain Baru", slug: "panduan-memulai-genshin-impact", category: "TUTORIAL", gameId: ids.genshin, excerpt: "Urutan eksplorasi, pengelolaan resin, dan prioritas peningkatan karakter untuk pemain baru.", content: "Selesaikan misi pembuka untuk membuka sistem utama dan jelajahi wilayah secara bertahap. Gunakan resin secara rutin dan prioritaskan satu tim inti sebelum menyebarkan sumber daya ke banyak karakter." },
  { id: "30000000-0000-4000-8000-000000000005", title: "Mengenal Strategi Build di Elden Ring", slug: "analisis-meta-elden-ring-komunitas", category: "ESPORTS", gameId: ids.elden, excerpt: "Memahami atribut, perlengkapan, dan pengelolaan stamina saat menyusun build.", content: "Build yang efektif menyesuaikan atribut dengan gaya bermain dan perlengkapan yang digunakan. Selain statistik, latihan timing, jarak, dan pengelolaan stamina berperan besar dalam menghadapi lawan." },
  { id: "30000000-0000-4000-8000-000000000006", title: "Komunitas Game dan Kegiatan Sosial", slug: "komunitas-lokal-kegiatan-sosial-gaming", category: "NEWS", gameId: ids.fc, excerpt: "Contoh liputan kegiatan komunitas dan cara menyajikan informasi acara secara bertanggung jawab.", content: "Artikel contoh PLAYORA untuk kategori berita komunitas. Saat membagikan acara, cantumkan sumber resmi, penyelenggara, jadwal, dan informasi pendaftaran yang dapat diverifikasi." },
];

async function main() {
  const now = new Date();
  const passwordHash = await bcrypt.hash(randomBytes(48).toString("hex"), 12);

  // Author row is inactive and uses an unrecoverable random password; it cannot log in.
  await prisma.user.upsert({
    where: { id: ids.editor },
    update: { name: "Tim Editorial PLAYORA", isActive: false },
    create: {
      id: ids.editor,
      name: "Tim Editorial PLAYORA",
      username: "playora-content-editor",
      email: "playora-content-editor@playora.invalid",
      passwordHash,
      role: "USER",
      isActive: false,
      bio: "Identitas sistem untuk konten contoh beta; akun tidak dapat digunakan untuk masuk.",
    },
  });

  for (const platform of platforms) {
    await prisma.platform.upsert({ where: { id: platform.id }, update: { name: platform.name }, create: platform });
  }

  for (const game of games) {
    const { platforms: platformIds, releaseDate, popular, ...fields } = game;
    await prisma.game.upsert({
      where: { id: game.id },
      update: { ...fields, releaseDate: new Date(`${releaseDate}T00:00:00.000Z`), isPopular: popular, status: "PUBLISHED" },
      create: { ...fields, releaseDate: new Date(`${releaseDate}T00:00:00.000Z`), isPopular: popular, status: "PUBLISHED" },
    });
    for (const platformId of platformIds) {
      await prisma.gamePlatform.upsert({
        where: { gameId_platformId: { gameId: game.id, platformId } },
        update: {},
        create: { gameId: game.id, platformId },
      });
    }
  }

  for (const [index, article] of articles.entries()) {
    const publishedAt = new Date(now.getTime() - index * 60_000);
    await prisma.article.upsert({
      where: { id: article.id },
      update: { ...article, authorId: ids.editor, status: "PUBLISHED", publishedAt },
      create: { ...article, authorId: ids.editor, status: "PUBLISHED", publishedAt },
    });
  }

  const tournament = {
    id: ids.tournament,
    gameId: ids.valorant,
    title: "Turnamen Demo PLAYORA: Community Cup",
    slug: "turnamen-demo-playora-community-cup",
    organizerName: "PLAYORA Beta (data contoh)",
    description: "Turnamen contoh untuk pengujian halaman beta. Acara ini bukan pendaftaran resmi dan tidak menerima peserta.",
    registrationUrl: null,
    contact: null,
    startDate: new Date("2027-01-15T00:00:00.000Z"),
    endDate: new Date("2027-01-17T00:00:00.000Z"),
    registrationDeadline: null,
    format: "5v5, single elimination (contoh)",
    teamCount: 16,
    registrationMethod: "Data demo; tidak menerima pendaftaran",
    prizePool: "Tidak ada hadiah; data demo",
    requirements: "Data contoh untuk pengujian beta PLAYORA.",
    isPublished: true,
    publishedAt: now,
    publishedBy: null,
  };
  await prisma.tournament.upsert({
    where: { id: tournament.id },
    update: tournament,
    create: tournament,
  });

  console.log(`Content seed selesai: ${games.length} game, ${articles.length} artikel, 1 turnamen contoh.`);
}

main()
  .catch((error) => {
    console.error("Content seed gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
