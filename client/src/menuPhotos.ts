// Foto menu brand yang dibundel bersama aplikasi: diunduh saat
// build dari situs resmi Fore Coffee (static.fore.coffee, persis URL
// foto di fore.coffee/id/menu), Kopi Kenangan (cdn.kopikenangan.com,
// persis URL foto di kenanganglobal.com/id/menu), dan Janji Jiwa
// (www.jiwagroup.com — foto produk botol 1 Liter #SatuJanji dari toko
// resmi Jiwa Group; situs korporatnya tidak menerbitkan foto menu
// per item lain). Foto menu gelas & Jiwa Toast Janji Jiwa ditambah
// 2026-12-07 dari listing GoFood Janji Jiwa (i.gojekapi.com) dan
// janjijiwa.menumakanan.com (daftar menu Janji Jiwa per item) atas
// permintaan pemilik. Dipakai sebagai foto kartu menu bila foto blob
// aplikasi untuk menu itu belum terisi; foto unggahan admin (blob)
// selalu menang atas foto bundel ini.
// Batch 2026-12-07 (permintaan pemilik: cari gambar menu yang belum
// ada di internet dan langsung pasang): 91 foto tambahan untuk menu
// yang sebelumnya tanpa foto — Fore +10 (CDN resmi static.fore.coffee
// & listing GoFood Fore), Kopi Kenangan +28 (CDN resmi brand, GoFood,
// GrabFood, kopikenangan.menumakanan.com), Janji Jiwa +53 (listing
// GoFood Janji Jiwa & Jiwa Toast, Blibli, Jagel). Semua diverifikasi
// visual satu per satu; yang tidak ketemu foto produk aslinya
// (Taro Cloud Milk Tea, Seliter Kenangan — Kopi Susu Black Aren,
// Thai Chicken Spaghetti) tetap tanpa foto bundel. URL sumber tiap
// foto tercatat di server/src/{fore,kk,jj}ItemImages.ts.
import img0 from "./assets/menu/fore-coffee-aceh-gayo.jpg";
import img1 from "./assets/menu/fore-coffee-almond-choco.jpg";
import img2 from "./assets/menu/fore-coffee-almond-choco-1l.jpg";
import img3 from "./assets/menu/fore-coffee-almond-croissant.jpg";
import img4 from "./assets/menu/fore-coffee-aren-latte-1l.jpg";
import img5 from "./assets/menu/fore-coffee-bali-kintamani.jpg";
import img6 from "./assets/menu/fore-coffee-banana-chocolate-cake.jpg";
import img7 from "./assets/menu/fore-coffee-beef-dan-omelette-toast.jpg";
import img8 from "./assets/menu/fore-coffee-beef-mentai-sandwich.png";
import img9 from "./assets/menu/fore-coffee-berry-manuka-americano.jpg";
import img10 from "./assets/menu/fore-coffee-blueberry-cheese-muffin.png";
import img11 from "./assets/menu/fore-coffee-bumi-latte-1l.jpg";
import img12 from "./assets/menu/fore-coffee-butter-croissant.jpg";
import img13 from "./assets/menu/fore-coffee-buttercream-tiramisu-latte.jpg";
import img14 from "./assets/menu/fore-coffee-butterscotch-milk-crumble.jpg";
import img15 from "./assets/menu/fore-coffee-butterscotch-sea-salt-latte-1l.jpg";
import img16 from "./assets/menu/fore-coffee-caf-latte.jpg";
import img17 from "./assets/menu/fore-coffee-caf-latte-1l.jpg";
import img18 from "./assets/menu/fore-coffee-cappuccino.jpg";
import img19 from "./assets/menu/fore-coffee-caramel-praline-coffee-ice-blended.jpg";
import img20 from "./assets/menu/fore-coffee-caramel-praline-macchiato.jpg";
import img21 from "./assets/menu/fore-coffee-caramel-praline-macchiato-1l.jpg";
import img22 from "./assets/menu/fore-coffee-cheesy-tuna-sandwich.png";
import img23 from "./assets/menu/fore-coffee-chicken-teriyaki-sandwich.png";
import img24 from "./assets/menu/fore-coffee-choco-caramel-cloud.jpg";
import img25 from "./assets/menu/fore-coffee-choco-cookie-shake.jpg";
import img26 from "./assets/menu/fore-coffee-choco-melt-muffin.png";
import img27 from "./assets/menu/fore-coffee-chocolate-ice-blended.jpg";
import img28 from "./assets/menu/fore-coffee-classic-milo.jpg";
import img29 from "./assets/menu/fore-coffee-coco-peach-fusion.jpg";
import img30 from "./assets/menu/fore-coffee-coco-peach-fusion-1l.jpg";
import img31 from "./assets/menu/fore-coffee-dark-chocolate.jpg";
import img32 from "./assets/menu/fore-coffee-dark-chocolate-1l.jpg";
import img33 from "./assets/menu/fore-coffee-dirty-matchapresso.jpg";
import img34 from "./assets/menu/fore-coffee-double-iced-shaken-latte.jpg";
import img35 from "./assets/menu/fore-coffee-english-breakfast.jpg";
import img36 from "./assets/menu/fore-coffee-espresso.jpg";
import img37 from "./assets/menu/fore-coffee-green-tea-jasmine.jpg";
import img38 from "./assets/menu/fore-coffee-green-tea-mint.jpg";
import img39 from "./assets/menu/fore-coffee-hibiscus-lychee-peach-yakult.jpg";
import img40 from "./assets/menu/fore-coffee-iced-americano.jpg";
import img41 from "./assets/menu/fore-coffee-iced-aren-latte.jpg";
import img42 from "./assets/menu/fore-coffee-iced-bumi-latte.jpg";
import img43 from "./assets/menu/fore-coffee-iced-buttercream-latte.jpg";
import img44 from "./assets/menu/fore-coffee-iced-butterscotch-sea-salt-latte.jpg";
import img45 from "./assets/menu/fore-coffee-iced-kopi-dari-tani.jpg";
import img46 from "./assets/menu/fore-coffee-iced-pandan-latte.jpg";
import img47 from "./assets/menu/fore-coffee-kopi-dari-tani-1l.jpg";
import img48 from "./assets/menu/fore-coffee-kouign-amann.jpg";
import img49 from "./assets/menu/fore-coffee-malty-latte.jpg";
import img50 from "./assets/menu/fore-coffee-manuka-americano.jpg";
import img51 from "./assets/menu/fore-coffee-matcha-butter-salt-cream.jpg";
import img52 from "./assets/menu/fore-coffee-matcha-green-tea.jpg";
import img53 from "./assets/menu/fore-coffee-matcha-green-tea-1l.jpg";
import img54 from "./assets/menu/fore-coffee-matcha-ice-blended.jpg";
import img55 from "./assets/menu/fore-coffee-mushroom-truffle-sandwich.jpg";
import img56 from "./assets/menu/fore-coffee-nutty-oat-latte.jpg";
import img57 from "./assets/menu/fore-coffee-nutty-oat-latte-1l.jpg";
import img58 from "./assets/menu/fore-coffee-pain-au-chocolat.jpg";
import img59 from "./assets/menu/fore-coffee-pandan-latte-1l.jpg";
import img60 from "./assets/menu/fore-coffee-pure-chamomile.jpg";
import img61 from "./assets/menu/fore-coffee-roll-cake-cheese-pandan.jpg";
import img62 from "./assets/menu/fore-coffee-roll-cake-mocha.jpg";
import img63 from "./assets/menu/fore-coffee-roll-cake-peanut-butter-dan-jam.jpg";
import img64 from "./assets/menu/fore-coffee-salted-spanish-latte.jpg";
import img65 from "./assets/menu/fore-coffee-salted-spanish-latte-1l.jpg";
import img66 from "./assets/menu/fore-coffee-smoked-beef-dan-cheese-sandwich.png";
import img67 from "./assets/menu/fore-coffee-starrycano.jpg";
import img68 from "./assets/menu/fore-coffee-strawberry-ice-blended.jpg";
import img69 from "./assets/menu/fore-coffee-sunny-citrus-jasmine.jpg";
import img70 from "./assets/menu/fore-coffee-sunrise-mont-black.jpg";
import img71 from "./assets/menu/fore-coffee-toraja-sapan.jpg";
import img72 from "./assets/menu/fore-coffee-triple-cheese-danish.jpg";
import img73 from "./assets/menu/fore-coffee-triple-peach-americano.jpg";
import img74 from "./assets/menu/fore-coffee-vanilla-o-crumbs.jpg";
import img75 from "./assets/menu/kopi-kenangan-adam-ayam-toast.jpg";
import img76 from "./assets/menu/kopi-kenangan-americano.jpg";
import img77 from "./assets/menu/kopi-kenangan-avocado-caramel.jpg";
import img78 from "./assets/menu/kopi-kenangan-avocado-coffee.jpg";
import img79 from "./assets/menu/kopi-kenangan-avocado-milk.jpg";
import img80 from "./assets/menu/kopi-kenangan-bambang-choco-cheese-toast.jpg";
import img81 from "./assets/menu/kopi-kenangan-banana-americano.jpg";
import img82 from "./assets/menu/kopi-kenangan-bananachoco-soft-baked-cookie.jpg";
import img83 from "./assets/menu/kopi-kenangan-beef-dan-cheese-jalape-o-bagel.jpg";
import img84 from "./assets/menu/kopi-kenangan-butterscotch-aren-latte.jpg";
import img85 from "./assets/menu/kopi-kenangan-butterscotch-kenangan-frappe.jpg";
import img86 from "./assets/menu/kopi-kenangan-butterscotch-sea-salt-crumble.jpg";
import img87 from "./assets/menu/kopi-kenangan-butterscotch-sea-salt-latte.jpg";
import img88 from "./assets/menu/kopi-kenangan-cappuccino.jpg";
import img89 from "./assets/menu/kopi-kenangan-caramel-dutch-choco.jpg";
import img90 from "./assets/menu/kopi-kenangan-caramel-latte.jpg";
import img91 from "./assets/menu/kopi-kenangan-caramel-macchiato.jpg";
import img92 from "./assets/menu/kopi-kenangan-choco-peanut-butter-panini.jpg";
import img93 from "./assets/menu/kopi-kenangan-chocolate-choux-puff.jpg";
import img94 from "./assets/menu/kopi-kenangan-chocolate-croissant.jpg";
import img95 from "./assets/menu/kopi-kenangan-chocolate-donut.jpg";
import img96 from "./assets/menu/kopi-kenangan-classic-peanut-butter-panini.jpg";
import img97 from "./assets/menu/kopi-kenangan-creamy-aren-latte.jpg";
import img98 from "./assets/menu/kopi-kenangan-double-choco-bagel.jpg";
import img99 from "./assets/menu/kopi-kenangan-dua-shot-iced-shaken.jpg";
import img100 from "./assets/menu/kopi-kenangan-dua-shot-og-aren.jpg";
import img101 from "./assets/menu/kopi-kenangan-dutch-choco-kenangan-frappe.jpg";
import img102 from "./assets/menu/kopi-kenangan-dutch-chocolate.jpg";
import img103 from "./assets/menu/kopi-kenangan-hazelnut-choco-milk-tea.jpg";
import img104 from "./assets/menu/kopi-kenangan-hazelnut-dutch-choco.jpg";
import img105 from "./assets/menu/kopi-kenangan-hazelnut-latte.jpg";
import img106 from "./assets/menu/kopi-kenangan-kenangan-milk-tea.jpg";
import img107 from "./assets/menu/kopi-kenangan-kopi-kenangan-mantan.jpg";
import img108 from "./assets/menu/kopi-kenangan-kopi-kenangan-mantan-frappe.jpg";
import img109 from "./assets/menu/kopi-kenangan-kopi-susu-black-aren.jpg";
import img110 from "./assets/menu/kopi-kenangan-korean-banana-latte.jpg";
import img111 from "./assets/menu/kopi-kenangan-latte.jpg";
import img112 from "./assets/menu/kopi-kenangan-lemon-black-tea.jpg";
import img113 from "./assets/menu/kopi-kenangan-light-americano.jpg";
import img114 from "./assets/menu/kopi-kenangan-light-kopi-kenangan-mantan.jpg";
import img115 from "./assets/menu/kopi-kenangan-matcha-espresso.jpg";
import img116 from "./assets/menu/kopi-kenangan-matcha-kenangan-frappe.jpg";
import img117 from "./assets/menu/kopi-kenangan-matcha-latte.jpg";
import img118 from "./assets/menu/kopi-kenangan-milk-oreo-crumble.jpg";
import img119 from "./assets/menu/kopi-kenangan-milo-dinosaurus.jpg";
import img120 from "./assets/menu/kopi-kenangan-mocha-latte.jpg";
import img121 from "./assets/menu/kopi-kenangan-og-aren-speculoos-latte.jpg";
import img122 from "./assets/menu/kopi-kenangan-og-thai-tea.jpg";
import img123 from "./assets/menu/kopi-kenangan-oatmeal-raisin-soft-baked-cookie.jpg";
import img124 from "./assets/menu/kopi-kenangan-oatside-kopi-kenangan-mantan.jpg";
import img125 from "./assets/menu/kopi-kenangan-oatside-latte.jpg";
import img126 from "./assets/menu/kopi-kenangan-oatside-matcha-latte.jpg";
import img127 from "./assets/menu/kopi-kenangan-oreo-shake.jpg";
import img128 from "./assets/menu/kopi-kenangan-pistachio-aren-latte.jpg";
import img129 from "./assets/menu/kopi-kenangan-raspberry-hibiscus.jpg";
import img130 from "./assets/menu/kopi-kenangan-roti-coklat-klasik.jpg";
import img131 from "./assets/menu/kopi-kenangan-roti-keju-manis.jpg";
import img132 from "./assets/menu/kopi-kenangan-spanish-latte.jpg";
import img133 from "./assets/menu/kopi-kenangan-strawberry-choux-puff.jpg";
import img134 from "./assets/menu/kopi-kenangan-strawberry-peanut-butter-panini.jpg";
import img135 from "./assets/menu/kopi-kenangan-sugar-donut.jpg";
import img136 from "./assets/menu/kopi-kenangan-susu-grass-jelly.jpg";
import img137 from "./assets/menu/kopi-kenangan-sweet-honey-soft-baked-cookie.jpg";
import img138 from "./assets/menu/kopi-kenangan-taro-cloud-latte.jpg";
import img139 from "./assets/menu/kopi-kenangan-triple-cheese-bagel.jpg";
import img140 from "./assets/menu/kopi-kenangan-vanilla-choux-puff.jpg";
import img141 from "./assets/menu/kopi-kenangan-vanilla-kenangan-frappe.jpg";
import img142 from "./assets/menu/kopi-kenangan-vanilla-latte.jpg";
import img143 from "./assets/menu/kopi-kenangan-wahyu-sapi-toast.jpg";
import img144 from "./assets/menu/janji-jiwa-1-liter-americano.jpg";
import img145 from "./assets/menu/janji-jiwa-1-liter-caramel-latte.jpg";
import img146 from "./assets/menu/janji-jiwa-1-liter-kopi-milo.jpg";
import img147 from "./assets/menu/janji-jiwa-1-liter-kopi-susu.jpg";
import img148 from "./assets/menu/janji-jiwa-1-liter-latte.jpg";
import img149 from "./assets/menu/janji-jiwa-1-liter-soklat.jpg";
import img150 from "./assets/menu/janji-jiwa-1-liter-vanilla-latte.jpg";
import img151 from "./assets/menu/janji-jiwa-es-kopi-susu.jpg";
import img152 from "./assets/menu/janji-jiwa-latte.jpg";
import img153 from "./assets/menu/janji-jiwa-kopi-milo.jpg";
import img154 from "./assets/menu/janji-jiwa-kopi-pokat.jpg";
import img155 from "./assets/menu/janji-jiwa-es-susu-matcha.jpg";
import img156 from "./assets/menu/janji-jiwa-americano.png";
import img157 from "./assets/menu/janji-jiwa-caramel-latte.png";
import img158 from "./assets/menu/janji-jiwa-hazelnut-latte.png";
import img159 from "./assets/menu/janji-jiwa-vanilla-latte.png";
import img160 from "./assets/menu/janji-jiwa-caramel-macchiato.png";
import img161 from "./assets/menu/janji-jiwa-hazelnut-choco.png";
import img162 from "./assets/menu/janji-jiwa-soklat.png";
import img163 from "./assets/menu/janji-jiwa-kopi-milo-macchiato.png";
import img164 from "./assets/menu/janji-jiwa-spicy-bulgogi-toast.png";
import img165 from "./assets/menu/janji-jiwa-beef-truffle-mayo-toast.png";
import img166 from "./assets/menu/janji-jiwa-smoked-beef-and-cheese-toast.png";
import img167 from "./assets/menu/janji-jiwa-egg-and-cheese-toast.png";
import img168 from "./assets/menu/janji-jiwa-crispy-chicken-mentai-toast.png";
import img169 from "./assets/menu/janji-jiwa-cheezy-crispy-chicken-mentai-toast.png";
import img170 from "./assets/menu/janji-jiwa-crunchy-choco-toast.png";
import img171 from "./assets/menu/fore-coffee-pandan-cloud-macchiato.jpg";
import img172 from "./assets/menu/fore-coffee-coconut-crunch-latte.jpg";
import img173 from "./assets/menu/fore-coffee-crunchy-cereal-latte.jpg";
import img174 from "./assets/menu/fore-coffee-crunchy-cereal-latte-1l.jpg";
import img175 from "./assets/menu/fore-coffee-golden-sweet-kurma.jpg";
import img176 from "./assets/menu/fore-coffee-granola-almondmilk-cocoa.jpg";
import img177 from "./assets/menu/fore-coffee-cempedak-cake.jpg";
import img178 from "./assets/menu/fore-coffee-klapertart-croissant.png";
import img179 from "./assets/menu/fore-coffee-pain-au-tiramisu.png";
import img180 from "./assets/menu/fore-coffee-cakalang-quiche.png";
import img181 from "./assets/menu/kopi-kenangan-kopi-kelapa.jpg";
import img182 from "./assets/menu/kopi-kenangan-cafe-malt-latte.jpg";
import img183 from "./assets/menu/kopi-kenangan-marie-regal-latte.jpg";
import img184 from "./assets/menu/kopi-kenangan-kopi-kenangan-mantan-with-sultan-boba.png";
import img185 from "./assets/menu/kopi-kenangan-susu-sultan-boba-gula-aren.jpg";
import img186 from "./assets/menu/kopi-kenangan-kenangan-milk-tea-with-sultan-boba.jpg";
import img187 from "./assets/menu/kopi-kenangan-cokelat-salted-caramel-with-sultan-boba.jpg";
import img188 from "./assets/menu/kopi-kenangan-mocha-latte-with-sultan-boba.jpg";
import img189 from "./assets/menu/kopi-kenangan-taro-milk.jpg";
import img190 from "./assets/menu/kopi-kenangan-taro-cloud-matcha.jpg";
import img191 from "./assets/menu/kopi-kenangan-100-persen-cokelat.jpg";
import img192 from "./assets/menu/kopi-kenangan-banana-choco.jpg";
import img193 from "./assets/menu/kopi-kenangan-og-aren-milky-speculoos.jpg";
import img194 from "./assets/menu/kopi-kenangan-fresh-lemonade.jpg";
import img195 from "./assets/menu/kopi-kenangan-thai-tea-loaded.jpg";
import img196 from "./assets/menu/kopi-kenangan-seliter-kenangan-kopi-kenangan-mantan.jpg";
import img197 from "./assets/menu/kopi-kenangan-seliter-kenangan-caramel-macchiato.jpg";
import img198 from "./assets/menu/kopi-kenangan-seliter-kenangan-americano.png";
import img199 from "./assets/menu/kopi-kenangan-seliter-kenangan-latte.jpg";
import img200 from "./assets/menu/kopi-kenangan-seliter-kenangan-thai-tea.jpg";
import img201 from "./assets/menu/kopi-kenangan-roti-srikaya.png";
import img202 from "./assets/menu/kopi-kenangan-butter-croissant.jpg";
import img203 from "./assets/menu/kopi-kenangan-donut-almond.jpg";
import img204 from "./assets/menu/kopi-kenangan-salt-bread-original.jpg";
import img205 from "./assets/menu/kopi-kenangan-salt-bread-choco-butter.png";
import img206 from "./assets/menu/kopi-kenangan-choco-chip-cookies.jpg";
import img207 from "./assets/menu/kopi-kenangan-friend-chip-cookie.jpg";
import img208 from "./assets/menu/kopi-kenangan-sandwich-smoked-beef-and-cheese.jpg";
import img209 from "./assets/menu/janji-jiwa-es-kopi-hitam.png";
import img210 from "./assets/menu/janji-jiwa-kopi-hitam-manis.jpg";
import img211 from "./assets/menu/janji-jiwa-kopi-dolce.jpg";
import img212 from "./assets/menu/janji-jiwa-kopi-pandan.jpg";
import img213 from "./assets/menu/janji-jiwa-kopi-soklat.jpg";
import img214 from "./assets/menu/janji-jiwa-kopi-susu-arome.jpg";
import img215 from "./assets/menu/janji-jiwa-caramel-creamy.jpg";
import img216 from "./assets/menu/janji-jiwa-hazelnut-mocha.jpg";
import img217 from "./assets/menu/janji-jiwa-coco-creamy-latte.jpg";
import img218 from "./assets/menu/janji-jiwa-java-caramel-with-oreo.jpg";
import img219 from "./assets/menu/janji-jiwa-es-koplo.jpg";
import img220 from "./assets/menu/janji-jiwa-soy-coffee-latte.jpg";
import img221 from "./assets/menu/janji-jiwa-cold-brew.jpg";
import img222 from "./assets/menu/janji-jiwa-sweetened-cold-brew.jpg";
import img223 from "./assets/menu/janji-jiwa-cold-brew-creme-macchiato.jpg";
import img224 from "./assets/menu/janji-jiwa-salted-caramel-macchiato.jpg";
import img225 from "./assets/menu/janji-jiwa-milo-macchiato.jpg";
import img226 from "./assets/menu/janji-jiwa-susu-arome-regal.jpg";
import img227 from "./assets/menu/janji-jiwa-susu-cincau.jpg";
import img228 from "./assets/menu/janji-jiwa-susu-kopi-jelly.jpg";
import img229 from "./assets/menu/janji-jiwa-caramelo.jpg";
import img230 from "./assets/menu/janji-jiwa-cookies-n-cream-with-oreo.jpg";
import img231 from "./assets/menu/janji-jiwa-berry-caramel-with-oreo.jpg";
import img232 from "./assets/menu/janji-jiwa-dirty-matcha-regal.jpg";
import img233 from "./assets/menu/janji-jiwa-sweet-hazelnut-matcha.jpg";
import img234 from "./assets/menu/janji-jiwa-sugem.jpg";
import img235 from "./assets/menu/janji-jiwa-soklat-berry.jpg";
import img236 from "./assets/menu/janji-jiwa-soya-pandan.jpg";
import img237 from "./assets/menu/janji-jiwa-soy-matcha-latte.jpg";
import img238 from "./assets/menu/janji-jiwa-earl-grey.jpg";
import img239 from "./assets/menu/janji-jiwa-teh-cincau-pandan.jpg";
import img240 from "./assets/menu/janji-jiwa-teh-dolce.jpg";
import img241 from "./assets/menu/janji-jiwa-brown-sugar-milk-tea-with-cincau.jpg";
import img242 from "./assets/menu/janji-jiwa-brown-sugar-milk-tea-with-coffee-jelly.jpg";
import img243 from "./assets/menu/janji-jiwa-brown-sugar-earl-grey-milk-tea.jpg";
import img244 from "./assets/menu/janji-jiwa-1-liter-hitam-manis.jpg";
import img245 from "./assets/menu/janji-jiwa-1-liter-hazelnut-latte.jpg";
import img246 from "./assets/menu/janji-jiwa-1-liter-kurma-tea-latte.jpg";
import img247 from "./assets/menu/janji-jiwa-egg-curry-mayo-toast.jpg";
import img248 from "./assets/menu/janji-jiwa-curry-tuna-toast.jpg";
import img249 from "./assets/menu/janji-jiwa-tuna-mayo-toast.jpg";
import img250 from "./assets/menu/janji-jiwa-crispy-chicken-toast.jpg";
import img251 from "./assets/menu/janji-jiwa-chicken-katsu-curry-mayo-toast.jpg";
import img252 from "./assets/menu/janji-jiwa-hamburg-curry-mayo-toast.jpg";
import img253 from "./assets/menu/janji-jiwa-crunchy-choco-cheese-toast.jpg";
import img254 from "./assets/menu/janji-jiwa-double-cheese-hamburg-toast.jpg";
import img255 from "./assets/menu/janji-jiwa-shrimp-tartar-mayo-toast.jpg";
import img256 from "./assets/menu/janji-jiwa-chitatoast-truffle-chicken.jpg";
import img257 from "./assets/menu/janji-jiwa-chitatoast-beef-bulgogi.jpg";
import img258 from "./assets/menu/janji-jiwa-shrimp-truffle-aioli-toast.jpg";
import img259 from "./assets/menu/janji-jiwa-tuna-lado-mudo-toast.jpg";
import img260 from "./assets/menu/janji-jiwa-beef-rendang-toast.jpg";
import img261 from "./assets/menu/janji-jiwa-keripik-oebi-pedas.jpg";

export const MENU_PHOTOS: Record<string, string> = {
  "fore-coffee:Aceh Gayo": img0,
  "fore-coffee:Almond Choco": img1,
  "fore-coffee:Almond Choco 1L": img2,
  "fore-coffee:Almond Croissant": img3,
  "fore-coffee:Aren Latte 1L": img4,
  "fore-coffee:Bali Kintamani": img5,
  "fore-coffee:Banana Chocolate Cake": img6,
  "fore-coffee:Beef & Omelette Toast": img7,
  "fore-coffee:Beef Mentai Sandwich": img8,
  "fore-coffee:Berry Manuka Americano": img9,
  "fore-coffee:Blueberry Cheese Muffin": img10,
  "fore-coffee:Bumi Latte 1L": img11,
  "fore-coffee:Butter Croissant": img12,
  "fore-coffee:Buttercream Tiramisu Latte": img13,
  "fore-coffee:Butterscotch Milk Crumble": img14,
  "fore-coffee:Butterscotch Sea Salt Latte 1L": img15,
  "fore-coffee:Café Latte": img16,
  "fore-coffee:Café Latte 1L": img17,
  "fore-coffee:Cappuccino": img18,
  "fore-coffee:Caramel Praline Coffee Ice Blended": img19,
  "fore-coffee:Caramel Praline Macchiato": img20,
  "fore-coffee:Caramel Praline Macchiato 1L": img21,
  "fore-coffee:Cheesy Tuna Sandwich": img22,
  "fore-coffee:Chicken Teriyaki Sandwich": img23,
  "fore-coffee:Choco Caramel Cloud": img24,
  "fore-coffee:Choco Cookie Shake": img25,
  "fore-coffee:Choco Melt Muffin": img26,
  "fore-coffee:Chocolate Ice Blended": img27,
  "fore-coffee:Classic Milo": img28,
  "fore-coffee:Coco Peach Fusion": img29,
  "fore-coffee:Coco Peach Fusion 1L": img30,
  "fore-coffee:Dark Chocolate": img31,
  "fore-coffee:Dark Chocolate 1L": img32,
  "fore-coffee:Dirty Matchapresso": img33,
  "fore-coffee:Double Iced Shaken Latte": img34,
  "fore-coffee:English Breakfast": img35,
  "fore-coffee:Espresso": img36,
  "fore-coffee:Green Tea Jasmine": img37,
  "fore-coffee:Green Tea Mint": img38,
  "fore-coffee:Hibiscus Lychee Peach Yakult": img39,
  "fore-coffee:Iced Americano": img40,
  "fore-coffee:Iced Aren Latte": img41,
  "fore-coffee:Iced Bumi Latte": img42,
  "fore-coffee:Iced Buttercream Latte": img43,
  "fore-coffee:Iced Butterscotch Sea Salt Latte": img44,
  "fore-coffee:Iced Kopi Dari Tani": img45,
  "fore-coffee:Iced Pandan Latte": img46,
  "fore-coffee:Kopi Dari Tani 1L": img47,
  "fore-coffee:Kouign-Amann": img48,
  "fore-coffee:Malty Latte": img49,
  "fore-coffee:Manuka Americano": img50,
  "fore-coffee:Matcha Butter Salt Cream": img51,
  "fore-coffee:Matcha Green Tea": img52,
  "fore-coffee:Matcha Green Tea 1L": img53,
  "fore-coffee:Matcha Ice Blended": img54,
  "fore-coffee:Mushroom Truffle Sandwich": img55,
  "fore-coffee:Nutty Oat Latte": img56,
  "fore-coffee:Nutty Oat Latte 1L": img57,
  "fore-coffee:Pain au Chocolat": img58,
  "fore-coffee:Pandan Latte 1L": img59,
  "fore-coffee:Pure Chamomile": img60,
  "fore-coffee:Roll Cake Cheese Pandan": img61,
  "fore-coffee:Roll Cake Mocha": img62,
  "fore-coffee:Roll Cake Peanut Butter & Jam": img63,
  "fore-coffee:Salted Spanish Latte": img64,
  "fore-coffee:Salted Spanish Latte 1L": img65,
  "fore-coffee:Smoked Beef & Cheese Sandwich": img66,
  "fore-coffee:Starrycano": img67,
  "fore-coffee:Strawberry Ice Blended": img68,
  "fore-coffee:Sunny Citrus Jasmine": img69,
  "fore-coffee:Sunrise Mont-Black": img70,
  "fore-coffee:Toraja Sapan": img71,
  "fore-coffee:Triple Cheese Danish": img72,
  "fore-coffee:Triple Peach Americano": img73,
  "fore-coffee:Vanilla O' Crumbs": img74,
  "kopi-kenangan:Adam Ayam Toast": img75,
  "kopi-kenangan:Americano": img76,
  "kopi-kenangan:Avocado Caramel": img77,
  "kopi-kenangan:Avocado Coffee": img78,
  "kopi-kenangan:Avocado Milk": img79,
  "kopi-kenangan:Bambang Choco Cheese Toast": img80,
  "kopi-kenangan:Banana Americano": img81,
  "kopi-kenangan:Bananachoco Soft Baked Cookie": img82,
  "kopi-kenangan:Beef & Cheese Jalapeño Bagel": img83,
  "kopi-kenangan:Butterscotch Aren Latte": img84,
  "kopi-kenangan:Butterscotch Kenangan Frappe": img85,
  "kopi-kenangan:Butterscotch Sea Salt Crumble": img86,
  "kopi-kenangan:Butterscotch Sea Salt Latte": img87,
  "kopi-kenangan:Cappuccino": img88,
  "kopi-kenangan:Caramel Dutch Choco": img89,
  "kopi-kenangan:Caramel Latte": img90,
  "kopi-kenangan:Caramel Macchiato": img91,
  "kopi-kenangan:Choco Peanut Butter Panini": img92,
  "kopi-kenangan:Chocolate Choux Puff": img93,
  "kopi-kenangan:Chocolate Croissant": img94,
  "kopi-kenangan:Chocolate Donut": img95,
  "kopi-kenangan:Classic Peanut Butter Panini": img96,
  "kopi-kenangan:Creamy Aren Latte": img97,
  "kopi-kenangan:Double Choco Bagel": img98,
  "kopi-kenangan:Dua Shot Iced Shaken": img99,
  "kopi-kenangan:Dua Shot OG Aren": img100,
  "kopi-kenangan:Dutch Choco Kenangan Frappe": img101,
  "kopi-kenangan:Dutch Chocolate": img102,
  "kopi-kenangan:Hazelnut Choco Milk Tea": img103,
  "kopi-kenangan:Hazelnut Dutch Choco": img104,
  "kopi-kenangan:Hazelnut Latte": img105,
  "kopi-kenangan:Kenangan Milk Tea": img106,
  "kopi-kenangan:Kopi Kenangan Mantan": img107,
  "kopi-kenangan:Kopi Kenangan Mantan Frappe": img108,
  "kopi-kenangan:Kopi Susu Black Aren": img109,
  "kopi-kenangan:Korean Banana Latte": img110,
  "kopi-kenangan:Latte": img111,
  "kopi-kenangan:Lemon Black Tea": img112,
  "kopi-kenangan:Light Americano": img113,
  "kopi-kenangan:Light Kopi Kenangan Mantan": img114,
  "kopi-kenangan:Matcha Espresso": img115,
  "kopi-kenangan:Matcha Kenangan Frappe": img116,
  "kopi-kenangan:Matcha Latte": img117,
  "kopi-kenangan:Milk Oreo Crumble": img118,
  "kopi-kenangan:Milo Dinosaurus": img119,
  "kopi-kenangan:Mocha Latte": img120,
  "kopi-kenangan:OG Aren Speculoos Latte": img121,
  "kopi-kenangan:OG Thai Tea": img122,
  "kopi-kenangan:Oatmeal Raisin Soft Baked Cookie": img123,
  "kopi-kenangan:Oatside Kopi Kenangan Mantan": img124,
  "kopi-kenangan:Oatside Latte": img125,
  "kopi-kenangan:Oatside Matcha Latte": img126,
  "kopi-kenangan:Oreo Shake": img127,
  "kopi-kenangan:Pistachio Aren Latte": img128,
  "kopi-kenangan:Raspberry Hibiscus": img129,
  "kopi-kenangan:Roti Coklat Klasik": img130,
  "kopi-kenangan:Roti Keju Manis": img131,
  "kopi-kenangan:Spanish Latte": img132,
  "kopi-kenangan:Strawberry Choux Puff": img133,
  "kopi-kenangan:Strawberry Peanut Butter Panini": img134,
  "kopi-kenangan:Sugar Donut": img135,
  "kopi-kenangan:Susu Grass Jelly": img136,
  "kopi-kenangan:Sweet Honey Soft Baked Cookie": img137,
  "kopi-kenangan:Taro Cloud Latte": img138,
  "kopi-kenangan:Triple Cheese Bagel": img139,
  "kopi-kenangan:Vanilla Choux Puff": img140,
  "kopi-kenangan:Vanilla Kenangan Frappe": img141,
  "kopi-kenangan:Vanilla Latte": img142,
  "kopi-kenangan:Wahyu Sapi Toast": img143,
  "janji-jiwa:1 Liter Americano": img144,
  "janji-jiwa:1 Liter Caramel Latte": img145,
  "janji-jiwa:1 Liter Kopi Milo": img146,
  "janji-jiwa:1 Liter Kopi Susu": img147,
  "janji-jiwa:1 Liter Latte": img148,
  "janji-jiwa:1 Liter Soklat": img149,
  "janji-jiwa:1 Liter Vanilla Latte": img150,
  "janji-jiwa:Es Kopi Susu": img151,
  "janji-jiwa:Latte": img152,
  "janji-jiwa:Kopi Milo": img153,
  "janji-jiwa:Kopi Pokat": img154,
  "janji-jiwa:Es Susu Matcha": img155,
  "janji-jiwa:Americano": img156,
  "janji-jiwa:Caramel Latte": img157,
  "janji-jiwa:Hazelnut Latte": img158,
  "janji-jiwa:Vanilla Latte": img159,
  "janji-jiwa:Caramel Macchiato": img160,
  "janji-jiwa:Hazelnut Choco": img161,
  "janji-jiwa:Soklat": img162,
  "janji-jiwa:Kopi Milo Macchiato": img163,
  "janji-jiwa:Spicy Bulgogi Toast": img164,
  "janji-jiwa:Beef Truffle Mayo Toast": img165,
  "janji-jiwa:Smoked Beef and Cheese Toast": img166,
  "janji-jiwa:Egg and Cheese Toast": img167,
  "janji-jiwa:Crispy Chicken Mentai Toast": img168,
  "janji-jiwa:Cheezy Crispy Chicken Mentai Toast": img169,
  "janji-jiwa:Crunchy Choco Toast": img170,
  "fore-coffee:Pandan Cloud Macchiato": img171,
  "fore-coffee:Coconut Crunch Latte": img172,
  "fore-coffee:Crunchy Cereal Latte": img173,
  "fore-coffee:Crunchy Cereal Latte 1L": img174,
  "fore-coffee:Golden Sweet Kurma": img175,
  "fore-coffee:Granola Almondmilk Cocoa": img176,
  "fore-coffee:Cempedak Cake": img177,
  "fore-coffee:Klapertart Croissant": img178,
  "fore-coffee:Pain au Tiramisu": img179,
  "fore-coffee:Cakalang Quiche": img180,
  "kopi-kenangan:Kopi Kelapa": img181,
  "kopi-kenangan:Cafe Malt Latte": img182,
  "kopi-kenangan:Marie Regal Latte": img183,
  "kopi-kenangan:Kopi Kenangan Mantan with Sultan Boba": img184,
  "kopi-kenangan:Susu Sultan Boba Gula Aren": img185,
  "kopi-kenangan:Kenangan Milk Tea with Sultan Boba": img186,
  "kopi-kenangan:Cokelat Salted Caramel with Sultan Boba": img187,
  "kopi-kenangan:Mocha Latte with Sultan Boba": img188,
  "kopi-kenangan:Taro Milk": img189,
  "kopi-kenangan:Taro Cloud Matcha": img190,
  "kopi-kenangan:100% Cokelat": img191,
  "kopi-kenangan:Banana Choco": img192,
  "kopi-kenangan:OG Aren Milky Speculoos": img193,
  "kopi-kenangan:Fresh Lemonade": img194,
  "kopi-kenangan:Thai Tea Loaded": img195,
  "kopi-kenangan:Seliter Kenangan — Kopi Kenangan Mantan": img196,
  "kopi-kenangan:Seliter Kenangan — Caramel Macchiato": img197,
  "kopi-kenangan:Seliter Kenangan — Americano": img198,
  "kopi-kenangan:Seliter Kenangan — Latte": img199,
  "kopi-kenangan:Seliter Kenangan — Thai Tea": img200,
  "kopi-kenangan:Roti Srikaya": img201,
  "kopi-kenangan:Butter Croissant": img202,
  "kopi-kenangan:Donut Almond": img203,
  "kopi-kenangan:Salt Bread Original": img204,
  "kopi-kenangan:Salt Bread Choco Butter": img205,
  "kopi-kenangan:Choco Chip Cookies": img206,
  "kopi-kenangan:Friend Chip Cookie": img207,
  "kopi-kenangan:Sandwich Smoked Beef and Cheese": img208,
  "janji-jiwa:Es Kopi Hitam": img209,
  "janji-jiwa:Kopi Hitam Manis": img210,
  "janji-jiwa:Kopi Dolce": img211,
  "janji-jiwa:Kopi Pandan": img212,
  "janji-jiwa:Kopi Soklat": img213,
  "janji-jiwa:Kopi Susu Arome": img214,
  "janji-jiwa:Caramel Creamy": img215,
  "janji-jiwa:Hazelnut Mocha": img216,
  "janji-jiwa:Coco Creamy Latte": img217,
  "janji-jiwa:Java Caramel with OREO": img218,
  "janji-jiwa:Es Koplo": img219,
  "janji-jiwa:Soy Coffee Latte": img220,
  "janji-jiwa:Cold Brew": img221,
  "janji-jiwa:Sweetened Cold Brew": img222,
  "janji-jiwa:Cold Brew Crème Macchiato": img223,
  "janji-jiwa:Salted Caramel Macchiato": img224,
  "janji-jiwa:Milo Macchiato": img225,
  "janji-jiwa:Susu Arome Regal": img226,
  "janji-jiwa:Susu Cincau": img227,
  "janji-jiwa:Susu Kopi Jelly": img228,
  "janji-jiwa:Caramelo": img229,
  "janji-jiwa:Cookies n Cream with OREO": img230,
  "janji-jiwa:Berry Caramel with OREO": img231,
  "janji-jiwa:Dirty Matcha Regal": img232,
  "janji-jiwa:Sweet Hazelnut Matcha": img233,
  "janji-jiwa:Sugem": img234,
  "janji-jiwa:Soklat Berry": img235,
  "janji-jiwa:Soya Pandan": img236,
  "janji-jiwa:Soy Matcha Latte": img237,
  "janji-jiwa:Earl Grey": img238,
  "janji-jiwa:Teh Cincau Pandan": img239,
  "janji-jiwa:Teh Dolce": img240,
  "janji-jiwa:Brown Sugar Milk Tea With Cincau": img241,
  "janji-jiwa:Brown Sugar Milk Tea With Coffee Jelly": img242,
  "janji-jiwa:Brown Sugar Earl Grey Milk Tea": img243,
  "janji-jiwa:1 Liter Hitam Manis": img244,
  "janji-jiwa:1 Liter Hazelnut Latte": img245,
  "janji-jiwa:1 Liter Kurma Tea Latte": img246,
  "janji-jiwa:Egg Curry Mayo Toast": img247,
  "janji-jiwa:Curry Tuna Toast": img248,
  "janji-jiwa:Tuna Mayo Toast": img249,
  "janji-jiwa:Crispy Chicken Toast": img250,
  "janji-jiwa:Chicken Katsu Curry Mayo Toast": img251,
  "janji-jiwa:Hamburg Curry Mayo Toast": img252,
  "janji-jiwa:Crunchy Choco Cheese Toast": img253,
  "janji-jiwa:Double Cheese Hamburg Toast": img254,
  "janji-jiwa:Shrimp Tartar Mayo Toast": img255,
  "janji-jiwa:ChitaToast Truffle Chicken": img256,
  "janji-jiwa:ChitaToast Beef Bulgogi": img257,
  "janji-jiwa:Shrimp Truffle Aioli Toast": img258,
  "janji-jiwa:Tuna Lado Mudo Toast": img259,
  "janji-jiwa:Beef Rendang Toast": img260,
  "janji-jiwa:Keripik Oebi Pedas": img261,
};
