// Foto menu Janji Jiwa dari sumber terbit brand (ditarik 2026-12-07):
// situs korporat Jiwa Group (www.jiwagroup.com) tidak menerbitkan
// katalog menu per item maupun direktori outlet — satu-satunya foto
// produk menu resmi di situsnya adalah lini botol 1 Liter #SatuJanji
// di toko resminya (jiwagroup.com/id/shop, kategori "1 Liter
// #SatuJanji"). Atas permintaan pemilik, foto menu gelas & Jiwa Toast
// ditambah dari listing GoFood Janji Jiwa (i.gojekapi.com — foto menu
// resmi yang diterbitkan Janji Jiwa di GoFood) dan dari
// janjijiwa.menumakanan.com (daftar menu Janji Jiwa per item).
// Peta ini memasangkan nama menu seed Janji Jiwa di katalog dengan URL
// foto produknya. Saat seed berjalan, server mengunduh foto dari URL
// ini dan menyimpannya sebagai blob milik aplikasi; menu yang sudah
// punya foto (termasuk hasil unggahan admin) tidak pernah ditimpa.
// Semua foto ini juga dibundel di client/src/assets/menu/ (lihat
// client/src/menuPhotos.ts), jadi foto tetap tampil walau unduhan
// server gagal — janjijiwa.menumakanan.com melindungi unduhan
// langsung dengan pemeriksaan bot Cloudflare, sehingga unduhan
// server dari domain itu biasanya terlewati dan salinan bundel yang
// dipakai. Pasangan nama mengikuti nama menu di sumbernya:
// "Kopi Susu Aren" (GoFood) = menu "Es Kopi Susu", "Coffee Latte"
// (GoFood) = menu "Latte", "Matcha" (GoFood) = menu "Es Susu Matcha",
// "Classic Chocolate" (menumakanan) = menu "Soklat", dan "Milo Mocha
// Macchiato" (menumakanan) = menu "Kopi Milo Macchiato". Foto "Kopi
// Pokat Soklat" dari GoFood tidak dipasangkan: katalog tidak punya
// menu bernama itu ("Kopi Pokat" dan "Kopi Soklat" adalah minuman
// yang berbeda).
export const JJ_ITEM_IMAGE_URLS: Record<string, string> = {
  "1 Liter Americano": "https://www.jiwagroup.com/media/shop/item-1625027528Americano-(1).jpg",
  "1 Liter Caramel Latte": "https://www.jiwagroup.com/media/shop/item-16262455601LITER_CARAMELLATTE.jpg",
  "1 Liter Kopi Milo": "https://www.jiwagroup.com/media/shop/item-16262453441LITER_KOPIMILO.jpg",
  "1 Liter Kopi Susu": "https://www.jiwagroup.com/media/shop/item-16250274581-LITER-KOPI-SUSU-.jpg",
  "1 Liter Latte": "https://www.jiwagroup.com/media/shop/item-16250275511-LITER-LATTE-.jpg",
  "1 Liter Soklat": "https://www.jiwagroup.com/media/shop/item-1625027420Soklat-(1).jpg",
  "1 Liter Vanilla Latte": "https://www.jiwagroup.com/media/shop/item-16262449211LITER_VANILLALATTE.jpg",
  // Listing GoFood Janji Jiwa (foto menu resmi brand di GoFood).
  "Es Kopi Susu": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ac5a2e94-2031-4343-ae7b-a3f0ca14f3c1_menu-item-image_1668345732918.jpg",
  "Latte": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/43622366-2167-4a24-81fb-38af30c8da02_menu-item-image_1656989369749.jpg",
  "Kopi Milo": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a5217955-bc9a-48b8-b500-146440b6e217_menu-item-image_1691942365846.jpg",
  "Kopi Pokat": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/b83a45e4-464f-4eae-9b04-b640111b85b4_6d2319af-1d5b-4a49-b5fb-d9f3f21cda4e_master-menu-item-image_1576481228282.jpg",
  "Es Susu Matcha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/fee50b75-1065-4e3a-9369-f95ef9926e07_menu-item-image_1691942354622.jpg",
  // janjijiwa.menumakanan.com — foto per item menu Janji Jiwa.
  "Americano": "https://janjijiwa.menumakanan.com/img/americano.png",
  "Caramel Latte": "https://janjijiwa.menumakanan.com/img/caramellatte.png",
  "Hazelnut Latte": "https://janjijiwa.menumakanan.com/img/hazelnut-latte.png",
  "Vanilla Latte": "https://janjijiwa.menumakanan.com/img/vanilla-latte.png",
  "Caramel Macchiato": "https://janjijiwa.menumakanan.com/img/caramel-macchiato.png",
  "Hazelnut Choco": "https://janjijiwa.menumakanan.com/img/hazelnut-choco.png",
  "Soklat": "https://janjijiwa.menumakanan.com/img/classic-chocolate.png",
  "Kopi Milo Macchiato": "https://janjijiwa.menumakanan.com/img/milo-mocha-macchiato.png",
  "Spicy Bulgogi Toast": "https://janjijiwa.menumakanan.com/img/spicy-bulgogi.png",
  "Beef Truffle Mayo Toast": "https://janjijiwa.menumakanan.com/img/beef-truffle-mayo.png",
  "Smoked Beef and Cheese Toast": "https://janjijiwa.menumakanan.com/img/smoked-beef-n-cheese.png",
  "Egg and Cheese Toast": "https://janjijiwa.menumakanan.com/img/egg-n-cheese.png",
  "Crispy Chicken Mentai Toast": "https://janjijiwa.menumakanan.com/img/crispy-chicken-mentai.png",
  "Cheezy Crispy Chicken Mentai Toast": "https://janjijiwa.menumakanan.com/img/cheezy-crispy-chicken-mentai.png",
  "Crunchy Choco Toast": "https://janjijiwa.menumakanan.com/img/crunchy-choco.png",
  // Batch 2026-12-07: 53 menu Janji Jiwa yang sebelumnya tanpa foto —
  // foto per item dari listing GoFood Janji Jiwa & Jiwa Toast
  // (i.gojekapi.com), Blibli (static-src.com), dan Jagel (jagel.id);
  // semua diverifikasi visual satu per satu. Foto Earl Grey di klien
  // adalah potongan foto ini (blok promo di bawahnya dibuang).
  "Es Kopi Hitam": "https://km.onlenkan.com/app/uploads/barang/B.png",
  "Kopi Hitam Manis": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/6851e9bf-735d-4c0e-a95c-f9193a2f4ef2_796582c0-dd9f-406d-92e2-21267760c302_master-menu-item-image_1576481238875.jpg",
  "Kopi Dolce": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/2867c84a-b9a6-4739-bc8e-bdb3a777400c_menu-item-image_1637032825785.jpg?resize=728%2C500",
  "Kopi Pandan": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/4ff7fc98-de00-4822-a94f-5bd4776d9ac6_menu-item-image_1637040763693.jpg?resize=728%2C500",
  "Kopi Soklat": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9d9916c3-5495-4a8e-a088-bc0441e18088_menu-item-image_1691942389203.jpg",
  "Kopi Susu Arome": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9c0bbc06-0c71-474a-9ca2-4190de23ee11_menu-item-image_1637033125337.jpg?resize=728%2C500",
  "Caramel Creamy": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/46c0091c-1546-4b48-acf9-75eb1ea5e9a5_menu-item-image_1637035380571.jpg?resize=728%2C500",
  "Hazelnut Mocha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/52952b04-f72c-4d53-a142-fe8b938f02d0_menu-item-image_1638428312873.jpg",
  "Coco Creamy Latte": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/38f7ca4c-aa47-44ef-bbdc-2cd9ec84b047_menu-item-image_1656987331337.jpg",
  "Java Caramel with OREO": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/82/MTA-10553021/kopi_janji_jiwa_java_caramel_with_oreo_full02_g46yccdb.jpg",
  "Es Koplo": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/69c15501-6f07-4390-aea1-2703481e1720_menu-item-image_1691942478662.jpg",
  "Soy Coffee Latte": "https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full/106/MTA-4849954/kopi_janji_jiwa_soy_coffee_latte_full02_gau9rmpw.jpg",
  "Cold Brew": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/775deddb-f24c-4d43-b011-7b9c626c5a1f_menu-item-image_1656986847578.jpg",
  "Sweetened Cold Brew": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/d1af308a-c0f7-46af-bd4d-c748799ca2f9_menu-item-image_1637058600654.jpg",
  "Cold Brew Crème Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/585e756c-b678-4138-94d3-14a3c37d15b7_menu-item-image_1656989632250.jpg",
  "Salted Caramel Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e9380995-7a3f-4499-bb69-67a9383f932e_menu-item-image_1692327779254.jpg",
  "Milo Macchiato": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/caa837a1-475a-467b-aa5a-2d5916b90531_menu-item-image_1656987248646.jpg",
  "Susu Arome Regal": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/7747eec9-e84d-4de7-9484-ed379e31250a_menu-item-image_1637050637914.jpg?resize=728%2C500",
  "Susu Cincau": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/4065a6ed-99d2-4207-a240-dae7dea5684f_menu-item-image_1637048803791.jpg?resize=728%2C500",
  "Susu Kopi Jelly": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e84d799a-eaa1-4bc8-a8e1-4bdf9e84b063_menu-item-image_1668346304239.jpg",
  "Caramelo": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9fdc6c42-cd9b-4a9a-bdc7-f34724d9e802_menu-item-image_1691948854258.jpg",
  "Cookies n Cream with OREO": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/1b5334aa-a8cc-4f8e-994d-a281bef5c3bc_menu-item-image_1668346256568.jpg",
  "Berry Caramel with OREO": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/6bede70c-09db-4e08-af46-6d59ecb7ac61_menu-item-image_1679038267224.jpg",
  "Dirty Matcha Regal": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/3fcf1176-2df6-479e-a006-e31d95e5cb6b_menu-item-image_1622800551079.jpg",
  "Sweet Hazelnut Matcha": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/477569c4-9886-466e-99b1-7bea5cc8311b_menu-item-image_1637045016271.jpg?resize=728%2C500",
  "Sugem": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/be18c022-147d-406a-b438-0e41cd41aad4_menu-item-image_1686127975708.jpg",
  "Soklat Berry": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/bef6c5d6-9682-46b1-9a69-4cf2b38a6178_menu-item-image_1642743232580.jpg?resize=728%2C500",
  "Soya Pandan": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/7a461a3c-b054-4ab4-9c43-4000e63d1274_Go-Biz_20210617_141129.jpeg?auto=format",
  "Soy Matcha Latte": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/23de89a2-2708-48f7-8431-40203c687164_cd2d5633-9c2d-45de-8c61-acd7a34e0a32_master-menu-item-image_1587575881151.jpg",
  "Earl Grey": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/95eb64af-0588-430d-a1c0-c47602c41fd2_menu-item-image_1680251368488.jpg",
  "Teh Cincau Pandan": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ebbf8b48-0349-4890-9084-83c75bbef243_menu-item-image_1637051247618.jpg",
  "Teh Dolce": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/ef80fc51-0d33-4c9f-a665-e5bed25f239d_menu-item-image_1656987073910.jpg",
  "Brown Sugar Milk Tea With Cincau": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/362db0d1-61f8-44ed-a08a-d92280cffdbc_menu-item-image_1637050966186.jpg",
  "Brown Sugar Milk Tea With Coffee Jelly": "https://www.jagel.id/api/listimage/v/Brown-Sugar-Milk-Tea-With-Coffe-Jelly---Large-0-7765f7182dfdcb2e.jpg",
  "Brown Sugar Earl Grey Milk Tea": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/3cb307fa-2561-4992-9b63-280bf5f8f006_9e24741d-04c8-4985-8840-c744aa57d906_master-menu-item-image_1587575555640.jpg",
  "1 Liter Hitam Manis": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/86372de9-3455-4708-8b1d-d406f78389f9_image.jpg?auto=format",
  "1 Liter Hazelnut Latte": "https://www.jagel.id/api/listimage/v/Hazelnut-Latte---1-Liter-0-7195f665a6caca10.jpg",
  "1 Liter Kurma Tea Latte": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/69f9dd52-daba-4b27-86b8-eb10f4f5f8c0_master-menu-item-image_1590926877468.jpg",
  "Egg Curry Mayo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/1dd40f46-af69-4941-9a96-d572b2e09644_master-menu-item-image_1607329150051.jpg?resize=728%2C500",
  "Curry Tuna Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/17ecd1f5-c6fa-47bc-9c77-3011e3ab1a1a_menu-item-image_1656990011687.jpg",
  "Tuna Mayo Toast": "https://img-mdpr.freetls.fastly.net/article/D5jf/nm/D5jfSwKmL9JmZ0ZFmSJg83owuQLfU0haYtjWru_KWpw.jpg?width=1400&disable=upscale&auto=webp",
  "Crispy Chicken Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/663597bd-d449-43b5-929d-3fe1325bffe0_84c91315-8cfd-44bb-a425-a9af42c507d6_master-menu-item-image_1585196383073.jpg",
  "Chicken Katsu Curry Mayo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/82fb7f45-2e45-4eaf-8b99-bcf92945dbf4_master-menu-item-image_1605842119669.jpg?resize=728%2C500",
  "Hamburg Curry Mayo Toast": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9c026515-39cb-488c-abe2-d637c74a514d_master-menu-item-image_1605842099596.jpg",
  "Crunchy Choco Cheese Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/adadcdcc-9714-4ec3-9737-92f8bc45854e_menu-item-image_1691943057939.jpg",
  "Double Cheese Hamburg Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/8df92e8b-4cdd-4aac-934e-5cd71f5baf56_menu-item-image_1618994617797.jpg",
  "Shrimp Tartar Mayo Toast": "https://static5.orstatic.com/userphoto2/photo/1B/11RW/07GMHK62159A5155E491DBpx.jpg",
  "ChitaToast Truffle Chicken": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/e7a653f4-421c-48b1-9baa-65f9178b569b_menu-item-image_1759734581980.jpg?auto=format",
  "ChitaToast Beef Bulgogi": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/139855b5-ef00-4139-8eec-8e6a14b244b0_menu-item-image_1759734482996.jpg?auto=format",
  "Shrimp Truffle Aioli Toast": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a4b31ff8-db0c-4abc-bf0c-d54b11fb7ce1_menu-item-image_1629362284138.jpg",
  "Tuna Lado Mudo Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/a1d80306-2feb-4e40-99af-870dd31da6e3_63ea8deb-25b9-41a2-9dde-4cc1eb65f507_master-menu-item-image_1580873752172.jpg",
  "Beef Rendang Toast": "https://i0.wp.com/i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/9aea1e69-1178-43f6-93e2-58c495bafd8e_menu-item-image_1691942888063.jpg",
  "Keripik Oebi Pedas": "https://i.gojekapi.com/darkroom/gofood-indonesia/v2/images/uploads/c8813a29-0418-4ecd-b7e3-0a5002a39596_menu-item-image_1630463096331.jpg",
};
