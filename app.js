"use strict";
/* BangunKu PWA static (GitHub Pages): data lokal IndexedDB (fallback localStorage),
   ekspor/impor JSON. Rumus kalkulator/RAB/RAP = port persis mesin Choukowee
   rab_rap_engine.py (tugas 66) supaya angka client = angka backend. Harga
   awal ASUMSI (di Drive tidak ada dokumen harga), bisa diubah di Katalog Harga Indonesia. */
const $ = (s, el=document) => el.querySelector(s);
const rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");
const uid = () => Math.random().toString(36).slice(2,10) + Date.now().toString(36);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hariIni = () => new Date().toLocaleDateString("en-CA", {timeZone:"Asia/Jakarta"});
function fmtTgl(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
function seninDari(tgl){ const d=new Date(tgl+"T00:00:00"); const geser=(d.getDay()+6)%7; d.setDate(d.getDate()-geser); return fmtTgl(d); }
function tambahHari(tgl,n){ const d=new Date(tgl+"T00:00:00"); d.setDate(d.getDate()+n); return fmtTgl(d); }
function toast(pesan){ const t=$("#toast"); t.textContent=pesan; t.classList.add("tampil"); setTimeout(()=>t.classList.remove("tampil"),2600); }

/* ---------- katalog harga Indonesia: patokan tengah riset pasar Jabodetabek 12 Des 2026
   (RISET-UKURAN-HARGA-MATERIAL-2026-12-12.md) — rentang pasar, BUKAN harga
   mati; ubah di menu Katalog Harga Indonesia sesuai toko/daerahmu. ---------- */
const HARGA_AWAL = {bata_merah:650,batako:3000,hebel_10:7300,hebel_15:11000,
semen_sak:70000,pasir:300000,split:300000,board_gypsum:70000,
hollow_4m:20000,sekrup_gypsum:350,compound:6500,lis_gypsum:12000,panel_pvc:60000,lis_pvc:10000,
kabel_nym_2x15:14000,kabel_nym_3x25:26000,conduit:4000,fitting_lampu:5000,saklar:20000,
stopkontak:20000,dos:5000,mcb:50000,box_mcb:45000,kanal_c_6m:100000,reng_6m:40000,sekrup_baja:800,
genteng_metal:43000,cat_tembok_kg:41000,cat_tembok_kaleng_5l:205000,plamir_kg:18000,keramik_dus:135000,upah_pasang_keramik:80000,
upah_pasang_bata:55000,upah_plester:20000,upah_acian:10000,upah_cor:120000,
upah_plafon_gypsum:65000,upah_plafon_pvc:65000,upah_titik_lampu:100000,upah_titik_stopkontak:100000,
upah_baja_ringan:60000,upah_cat:28000,upah_tukang_harian:190000,upah_kenek_harian:140000,
multiplek_122x244:185000,kaso_5x7_4m:45000,paku_kg:20000,kawat_bendrat_kg:18000,
upah_bekisting_kolom:75000,harga_galian_timbunan_m3:75000,
pipa_pvc_bersih_4m:65000,pipa_pvc_kotor_4m:145000,fitting_pvc_bersih:8000,
fitting_pvc_kotor:25000,lem_pvc_kaleng:35000,upah_titik_air_bersih:125000,
upah_titik_air_kotor:150000,
ac_unit_05pk:2800000,ac_unit_075pk:3300000,ac_unit_1pk:3800000,
ac_unit_15pk:5500000,ac_unit_2pk:7500000,ac_unit_25pk:9500000,
pipa_ac_per_m:125000,bracket_ac_set:75000,upah_pasang_ac:350000,
besi_batang_6:38000,besi_batang_8:62000,besi_batang_10:95000,
besi_batang_12:135000,besi_batang_13:160000,besi_batang_16:240000,
besi_batang_19:340000,upah_rakit_besi_kg:3500,
kusen_pintu_set:650000,kusen_jendela_set:450000,daun_pintu:850000,
engsel_pintu:45000,kunci_pintu_set:175000,upah_pasang_kusen_pintu:200000,
upah_pasang_kusen_jendela:150000,upah_pasang_daun_pintu:100000,
hollow_galvanis_6m:135000,spandek_lembar:185000,polycarbonate_lembar:350000,
sekrup_roofing:1200,cat_besi_kaleng:65000,upah_las_pagar_m2:150000,
upah_las_kanopi_m2:175000,
beton_mixer_m3:950000,pompa_beton:2500000};
/* label, satuan, rentang pasar, sumber — tampil di menu Katalog Harga Indonesia */
const HARGA_INFO = {
 bata_merah:["Bata merah","bh","Rp450–1.100/bh (median survei DKI Rp650)","Survei DCKTRP DKI 2026"],
 batako:["Batako press 40×20×10","bh","Rp2.500–3.500/bh","Supplier Jakarta, riset 12 Des 2026"],
 hebel_10:["Hebel 60×20×10 cm","bh","±Rp7.300/bh (Rp550–750rb/m³)","Survei DKI 2026"],
 hebel_15:["Hebel 60×20×15 cm","bh","±Rp11.000/bh (turunan per m³)","Riset 12 Des 2026"],
 semen_sak:["Semen sak 50 kg","sak","Rp59–105rb; median DKI ±75rb, DO ±55–73rb","Survei DKI + marketplace Des 2026"],
 pasir:["Pasir pasang/beton","m³","Truk Rp200–350rb/m³; eceran DKI Rp500–525rb/m³","Survei DKI + supplier truk 2026"],
 split:["Split/kerikil cor","m³","Truk ±255rb/m³; eceran DKI median 600rb/m³","Survei DKI + supplier 2026"],
 board_gypsum:["Board gypsum 120×240×9mm","lembar","Rp50–85rb/lembar","Marketplace Jabodetabek Des 2026"],
 hollow_4m:["Hollow plafon 4 m","batang","2×4 Rp13–16rb; 4×4 Rp16–20rb (4 m)","Listing Bogor 2026"],
 sekrup_gypsum:["Sekrup gypsum","pcs","Belum terverifikasi eceran Jabodetabek","ASUMSI lama"],
 compound:["Compound gypsum","kg","Sak 20 kg Rp80–180rb (Rp4–9rb/kg)","Riset 12 Des 2026"],
 lis_gypsum:["Lis gypsum","m","±Rp8–17rb/m","Riset 12 Des 2026"],
 panel_pvc:["Panel PVC 20cm×4m","lembar","Rp40–95rb/batang","Riset 12 Des 2026"],
 lis_pvc:["Lis PVC","m","±Rp8rb/m material","Riset 12 Des 2026"],
 kabel_nym_2x15:["Kabel NYM 2×1,5","m","Roll 50 m Rp679–950rb (±14–19rb/m)","Jabodetabek Des 2026"],
 kabel_nym_3x25:["Kabel NYM 3×2,5","m","Roll 50 m Rp1,30–1,65 jt (±26–33rb/m)","Jabodetabek Des 2026"],
 conduit:["Pipa conduit Ø20","m","Batang 3–4 m Rp10–15rb","Riset 12 Des 2026"],
 fitting_lampu:["Fitting lampu E27","pcs","Rp3–10rb/pcs","Riset 12 Des 2026"],
 saklar:["Saklar inbow","pcs","Triple Rp26,5–30rb","Jabodetabek Des 2026"],
 stopkontak:["Stopkontak inbow","pcs","Broco ±Rp19,5rb","Jabodetabek Des 2026"],
 dos:["Inbow dos","pcs","±Rp5rb/pcs","Jabodetabek Des 2026"],
 mcb:["MCB 1P","pcs","Broco Rp40–44rb; Schneider Rp55rb+","Riset 12 Des 2026"],
 box_mcb:["Box MCB","pcs","Rp29–120rb","Riset 12 Des 2026"],
 kanal_c_6m:["Kanal C75 0,75×6m","batang","Rp84–136rb; median DKI Rp100rb","Survei DKI 2026"],
 reng_6m:["Reng baja ringan 6m","batang","0,40: Rp33–45rb; 0,45: Rp40–60rb","Riset 12 Des 2026"],
 sekrup_baja:["Sekrup baja ringan","pcs","Belum terverifikasi eceran","ASUMSI lama"],
 genteng_metal:["Genteng metal pasir","m²","Survei DKI Rp43rb/m²","Survei DKI 2026"],
 cat_tembok_kg:["Cat tembok interior","kg","Median DKI Rp41.250/kg; 25 kg Rp770rb–1,26jt","Survei DKI 2026"],
 plamir_kg:["Plamir tembok","kg","5 kg Rp85–96rb (Rp17–19rb/kg)","Listing Des 2026"],
 keramik_dus:["Keramik 60×60 per dus","dus","Rp90–180rb/dus 1,44 m²","Riset 12 Des 2026"],
 cat_tembok_kaleng_5l:["Cat tembok kaleng 5 L (primer+top)","kaleng","Turunan median DKI Rp41.250/kg × 5 (kg≈L ASUMSI konversi)","Riset 12 Des 2026; mesin v1.2 asumsi Rp125rb di bawah rentang"],
 upah_pasang_keramik:["Upah pasang keramik (borongan, ASUMSI bisa diubah)","m²","Borongan umum Rp60–100rb/m²","Riset Jabodetabek 12 Des 2026; mesin v1.2 asumsi Rp35rb di bawah rentang"],
 upah_pasang_bata:["Upah pasang bata","m²","Borongan bata Rp50–75rb/m²","Bekasi/Jabodetabek 2026"],
 upah_plester:["Upah plester","m²/sisi","Plester+aci borongan Rp45–85rb/m²","Bekasi/Jabodetabek 2026"],
 upah_acian:["Upah acian","m²/sisi","Lihat plester+aci","Bekasi/Jabodetabek 2026"],
 upah_cor:["Upah cor beton","m³","Belum ada patokan riset","ASUMSI lama"],
 upah_plafon_gypsum:["Upah plafon gypsum","m²","Borongan Rp50–85rb/m²","Bekasi/Jabodetabek 2026"],
 upah_plafon_pvc:["Upah plafon PVC","m²","Terpasang+material PVC Rp150–275rb/m²","Riset 12 Des 2026"],
 upah_titik_lampu:["Upah titik lampu","titik","Borongan titik listrik Rp50–150rb","Bekasi/Jabodetabek 2026"],
 upah_titik_stopkontak:["Upah titik stopkontak","titik","Borongan titik listrik Rp50–150rb","Bekasi/Jabodetabek 2026"],
 upah_baja_ringan:["Upah baja ringan","m²","Paket terpasang rangka+penutup Rp210–310rb/m²","Riset 12 Des 2026"],
 upah_cat:["Upah pengecatan","m²","Borongan cat interior Rp18–40rb/m²","Bekasi/Jabodetabek 2026"],
 upah_tukang_harian:["Upah tukang harian","hari","Tukang batu Rp160–220rb/hari","Jabodetabek 2026"],
 upah_kenek_harian:["Upah kenek harian","hari","Kenek Rp120–160rb/hari","Jabodetabek 2026"],
 multiplek_122x244:["Multiplek 1,22×2,44 m (bekisting, ASUMSI bisa diubah)","lembar","Ukuran lembar 122×244 cm dari riset material; harga ASUMSI wajar Indonesia, cek toko daerahmu","ASUMSI batch3 12 Des 2026"],
 kaso_5x7_4m:["Kaso 5×7 panjang 4 m (rangka bekisting, ASUMSI bisa diubah)","batang","ASUMSI wajar Indonesia, cek toko daerahmu","ASUMSI batch3 12 Des 2026"],
 paku_kg:["Paku (ASUMSI bisa diubah)","kg","ASUMSI wajar Indonesia","ASUMSI batch3 12 Des 2026"],
 kawat_bendrat_kg:["Kawat bendrat (ASUMSI bisa diubah)","kg","ASUMSI wajar Indonesia","ASUMSI batch3 12 Des 2026"],
 upah_bekisting_kolom:["Upah bekisting kolom borongan (ASUMSI bisa diubah)","m²","ASUMSI borongan bekisting per m² luas bekisting","ASUMSI batch3 12 Des 2026"],
 harga_galian_timbunan_m3:["Harga galian/timbunan (ASUMSI bisa diubah)","m³","ASUMSI per m³, beda alat/akses tanah bisa jauh beda","ASUMSI batch3 12 Des 2026"],
 pipa_pvc_bersih_4m:["Pipa PVC air bersih 1/2 inci, batang 4 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, cek toko daerahmu","ASUMSI 12 Des 2026"],
 pipa_pvc_kotor_4m:["Pipa PVC air kotor 3 inci, batang 4 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, cek toko daerahmu","ASUMSI 12 Des 2026"],
 fitting_pvc_bersih:["Fitting PVC air bersih: knee/tee/sok (ASUMSI bisa diubah)","pcs","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 fitting_pvc_kotor:["Fitting PVC air kotor: knee/tee/sok (ASUMSI bisa diubah)","pcs","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 lem_pvc_kaleng:["Lem PVC per kaleng (ASUMSI bisa diubah)","kaleng","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 upah_titik_air_bersih:["Upah titik air bersih borongan (ASUMSI bisa diubah)","titik","ASUMSI borongan per titik, belum termasuk sanitair/keran","ASUMSI 12 Des 2026"],
 upah_titik_air_kotor:["Upah titik air kotor borongan (ASUMSI bisa diubah)","titik","ASUMSI borongan per titik, belum termasuk kloset/floor drain","ASUMSI 12 Des 2026"],
 ac_unit_05pk:["Unit AC 1/2 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 ac_unit_075pk:["Unit AC 3/4 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 ac_unit_1pk:["Unit AC 1 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 ac_unit_15pk:["Unit AC 1,5 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 ac_unit_2pk:["Unit AC 2 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 ac_unit_25pk:["Unit AC 2,5 PK (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda merek beda jauh","ASUMSI 12 Des 2026"],
 pipa_ac_per_m:["Pipa AC per meter: tembaga + insulasi + kabel (ASUMSI bisa diubah)","m","ASUMSI satu set per meter lari","ASUMSI 12 Des 2026"],
 bracket_ac_set:["Bracket outdoor AC per set (ASUMSI bisa diubah)","set","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 upah_pasang_ac:["Upah pasang AC per unit (ASUMSI bisa diubah)","unit","ASUMSI pasang standar, belum termasuk bobok/penambahan freon khusus","ASUMSI 12 Des 2026"],
 besi_batang_6:["Besi tulangan Ø6, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_8:["Besi tulangan Ø8, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_10:["Besi tulangan Ø10, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_12:["Besi tulangan Ø12, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_13:["Besi tulangan Ø13 ulir, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_16:["Besi tulangan Ø16 ulir, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 besi_batang_19:["Besi tulangan Ø19 ulir, batang 12 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 upah_rakit_besi_kg:["Upah rakit besi tulangan (ASUMSI bisa diubah)","kg","ASUMSI borongan per kg besi terpasang","ASUMSI 12 Des 2026"],
 kusen_pintu_set:["Kusen pintu kayu per set (ASUMSI bisa diubah)","set","ASUMSI patokan awal Indonesia, beda jenis kayu beda jauh","ASUMSI 12 Des 2026"],
 kusen_jendela_set:["Kusen jendela kayu per set (ASUMSI bisa diubah)","set","ASUMSI patokan awal Indonesia, belum termasuk kaca","ASUMSI 12 Des 2026"],
 daun_pintu:["Daun pintu kayu (ASUMSI bisa diubah)","unit","ASUMSI patokan awal Indonesia, beda model/kayu beda jauh","ASUMSI 12 Des 2026"],
 engsel_pintu:["Engsel pintu (ASUMSI bisa diubah)","pcs","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 kunci_pintu_set:["Kunci + handel pintu per set (ASUMSI bisa diubah)","set","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 upah_pasang_kusen_pintu:["Upah pasang kusen pintu (ASUMSI bisa diubah)","unit","ASUMSI borongan per kusen terpasang","ASUMSI 12 Des 2026"],
 upah_pasang_kusen_jendela:["Upah pasang kusen jendela (ASUMSI bisa diubah)","unit","ASUMSI borongan per kusen terpasang","ASUMSI 12 Des 2026"],
 upah_pasang_daun_pintu:["Upah pasang daun pintu + engsel/kunci (ASUMSI bisa diubah)","unit","ASUMSI borongan per daun terpasang","ASUMSI 12 Des 2026"],
 hollow_galvanis_6m:["Besi hollow galvanis 4x4, batang 6 m (ASUMSI bisa diubah)","batang","ASUMSI patokan awal Indonesia, harga besi ikut pasar","ASUMSI 12 Des 2026"],
 spandek_lembar:["Atap spandek per lembar, tutup ±2,4 m² (ASUMSI bisa diubah)","lembar","ASUMSI lembar lebar efektif 0,8 m × panjang 3 m","ASUMSI 12 Des 2026"],
 polycarbonate_lembar:["Atap polycarbonate per lembar, tutup ±2,1 m² (ASUMSI bisa diubah)","lembar","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 sekrup_roofing:["Sekrup roofing atap (ASUMSI bisa diubah)","pcs","ASUMSI patokan awal Indonesia","ASUMSI 12 Des 2026"],
 cat_besi_kaleng:["Cat besi per kaleng (ASUMSI bisa diubah)","kaleng","ASUMSI 0,15 kaleng/m² rangka pagar/kanopi","ASUMSI 12 Des 2026"],
 upah_las_pagar_m2:["Upah las pagar borongan (ASUMSI bisa diubah)","m²","ASUMSI borongan per m² pagar jadi","ASUMSI 12 Des 2026"],
 upah_las_kanopi_m2:["Upah las kanopi borongan (ASUMSI bisa diubah)","m²","ASUMSI borongan per m² kanopi jadi","ASUMSI 12 Des 2026"],
 beton_mixer_m3:["Beton ready-mix truk mixer (ASUMSI bisa diubah)","m³","ASUMSI patokan awal, beda mutu/daerah/jarak beda jauh","ASUMSI 12 Des 2026"],
 pompa_beton:["Sewa pompa beton per cor (ASUMSI bisa diubah)","kali","ASUMSI patokan awal, cek penyedia daerahmu","ASUMSI 12 Des 2026"]};
const HARGA_UNIT_DINDING={"bata_merah_1/2":"bata_merah","bata_merah_1":"bata_merah",
 "bata_merah_1\u00bd":"bata_merah","batako_10":"batako","batako_15":"batako",
 "hebel_10":"hebel_10","hebel_15":"hebel_15","omni":"bata_merah"};
const rupiah100 = x => Math.floor(x/100+0.5)*100, rupiah1000 = x => Math.floor(x/1000+0.5)*1000;
const ceilSak = kg => Math.ceil(kg/50);
let H = {}; const harga = k => H[k] ?? HARGA_AWAL[k];

/* ---------- kalkulator (port rab_rap_engine.py) ---------- */
function hasil(pekerjaan,satuan,volume,bahan,upah,sumber){
  const material=bahan.reduce((s,b)=>s+b[3],0);
  return {pekerjaan,satuan,volume,bahan,material,upah,total:material+upah,sumber};}
const JENIS_DINDING={
 "bata_merah_1/2":[70,11.5,0.043,"Bata merah 1/2 batu"],
 "bata_merah_1":[140,23,0.086,"Bata merah 1 batu"],
 "bata_merah_1\u00bd":[210,34.5,0.129,"Bata merah 1 1/2 batu"],
 "batako_10":[12.5,5,0.019,"Batako 10 cm"],"batako_15":[12.5,6.5,0.024,"Batako 15 cm"],
 "hebel_10":[8.33,2.5,0.009,"Hebel 10 cm"],"hebel_15":[8.33,3,0.011,"Hebel 15 cm"],
 "omni":[44,4,0.015,"Bata Omni"]};
const KERAMIK_DUS={"20x20":[25,0.04],"25x25":[16,0.0625],"30x30":[11,0.09],"40x40":[6,0.16],
 "50x50":[4,0.25],"60x60":[4,0.36],"80x80":[2,0.64],"100x100":[1,1.0],"120x60":[2,0.72],
 "20x40":[12,0.08],"25x50":[8,0.125]};
const KERAMIK_HARGA_DUS={"20x20":45000,"25x25":55000,"30x30":65000,"40x40":85000,
 "50x50":110000,"60x60":135000,"80x80":220000,"100x100":320000,"120x60":200000,
 "20x40":60000,"25x50":75000}; /* mesin v1.2 ASUMSI; 60x60 = katalog Indonesia */
const BERAT_BESI={6:0.222,8:0.395,10:0.617,12:0.888,13:1.042,16:1.578,19:2.226};
/* pilihan AC: [PK, BTU/jam, kunci harga unit] — kebutuhan kasar 500 BTU/m2 */
const PILIHAN_AC=[[0.5,5000,"ac_unit_05pk"],[0.75,7000,"ac_unit_075pk"],
 [1,9000,"ac_unit_1pk"],[1.5,12000,"ac_unit_15pk"],[2,18000,"ac_unit_2pk"],
 [2.5,24000,"ac_unit_25pk"]];
const labelPK=pk=>String(pk).replace(".",",").replace("0,5","1/2").replace("0,75","3/4");
const BONDEK_MM={"W-1000":1000,"W-800":800,"YR-40":940};
const KALKULATOR = {
 beton:{nama:"Beton K-225",keahlian:["batu","besi"],input:[["volume_m3","Volume (m³)","number"]],
  hitung(p){const sak=ceilSak(300*p.volume_m3);return hasil("Beton K-225","m3",p.volume_m3,[
   ["Semen",sak,"sak",sak*harga("semen_sak"),`${(300*p.volume_m3).toFixed(2)} kg → ${sak} sak`,300*p.volume_m3,"kg"],
   ["Pasir",+(0.45*p.volume_m3).toFixed(2),"m3",rupiah100(0.45*p.volume_m3*harga("pasir")),"0,45 m³/m³",0.45*p.volume_m3,"m3"],
   ["Split/kerikil",+(0.85*p.volume_m3).toFixed(2),"m3",rupiah100(0.85*p.volume_m3*harga("split")),"0,85 m³/m³",0.85*p.volume_m3,"m3"]],
   rupiah100(p.volume_m3*harga("upah_cor")),"AHSP-standar; harga ASUMSI");}},
 dinding_bata:{nama:"Dinding bata + plester + acian",keahlian:["batu"],
  input:[["luas_m2","Luas dinding (m²)","number"],["jenis","Jenis dinding","select",Object.entries(JENIS_DINDING).map(([k,v])=>[k,v[3]])],["sisi_plester","Sisi plester (1/2)","number"]],
  hitung(p){const sisi=p.sisi_plester||2,jenis=p.jenis||"bata_merah_1/2";
   const [unitM2,semenSpesi,pasirSpesi,namaUnit]=JENIS_DINDING[jenis];
   const unitTeoritis=unitM2*p.luas_m2,unitBeli=Math.ceil(unitTeoritis*1.05);
   const semenKg=semenSpesi*p.luas_m2+6.24*p.luas_m2*sisi+3.25*p.luas_m2*sisi,sak=ceilSak(semenKg);
   const pasir=pasirSpesi*p.luas_m2+0.024*p.luas_m2*sisi;
   return hasil(`Dinding ${namaUnit} + plester + acian`,"m2",p.luas_m2,[
   [namaUnit,unitBeli,"bh",unitBeli*harga(HARGA_UNIT_DINDING[jenis]||"bata_merah"),`${unitM2} bh/m² + wastage 5% (tabel SNI video)`,unitTeoritis,"bh"],
   ["Semen (pasang+plester+acian)",sak,"sak",sak*harga("semen_sak"),`${semenKg.toFixed(2)} kg → ${sak} sak`,semenKg,"kg"],
   ["Pasir",+pasir.toFixed(2),"m3",rupiah100(pasir*harga("pasir")),"pasang + plester (contoh video)",pasir,"m3"]],
   rupiah100(p.luas_m2*harga("upah_pasang_bata"))+rupiah100(p.luas_m2*sisi*harga("upah_plester"))+rupiah100(p.luas_m2*sisi*harga("upah_acian")),
   "unit+semen spesi tabel SNI video surveytopografi; plester 6,24kg/0,024m³ & acian 3,25kg per m²/sisi contoh video; wastage 5% ASUMSI");}},
 plafon_gypsum:{nama:"Plafon gypsum",keahlian:["plafon"],input:[["luas_m2","Luas plafon (m²)","number"],["keliling_m","Keliling ruangan (m)","number"]],
  hitung(p){const board=Math.ceil(p.luas_m2/2.88*1.04),hollowM=3.33*p.luas_m2+p.keliling_m,
   hollow=Math.ceil(hollowM/4),
   sekrup=Math.ceil(p.luas_m2*15/10)*10,compound=Math.ceil(0.35*p.luas_m2),lis=Math.ceil(p.keliling_m*1.05);
   return hasil("Plafon gypsum","m2",p.luas_m2,[
   ["Board gypsum 1.2x2.4m",board,"lembar",board*harga("board_gypsum"),"luas/2,88 × 1,04",p.luas_m2/2.88*1.04,"lembar"],
   ["Rangka hollow 4m",hollow,"batang",hollow*harga("hollow_4m"),`furring 2,50 + main channel 0,83 = 3,33 m/m² + wall angle keliling ${p.keliling_m} m = ${hollowM.toFixed(2)} m`,+hollowM.toFixed(2),"m"],
   ["Sekrup gypsum",sekrup,"pcs",sekrup*harga("sekrup_gypsum"),"15 pcs/m² (v1.2)",p.luas_m2*15,"pcs"],
   ["Compound (joint only)",compound,"kg",compound*harga("compound"),"0,35 kg/m² sambungan saja, BUKAN skim penuh",0.35*p.luas_m2,"kg"],
   ["Lis gypsum",lis,"m",lis*harga("lis_gypsum"),"keliling × 1,05",p.keliling_m*1.05,"m"]],
   rupiah100(p.luas_m2*harga("upah_plafon_gypsum")),"v1.2 koreksi HERMES-1: rangka 3,33 m/m² + wall angle; sekrup 15/m²; compound joint only; harga katalog Indonesia");}},
 plafon_pvc:{nama:"Plafon PVC",keahlian:["plafon"],input:[["luas_m2","Luas plafon (m²)","number"],["keliling_m","Keliling ruangan (m)","number"]],
  hitung(p){const panel=Math.ceil(p.luas_m2/0.8*1.05),hollowM=3.33*p.luas_m2+p.keliling_m,hollow=Math.ceil(hollowM/4),
   sekrup=Math.ceil(p.luas_m2*8/10)*10,lis=Math.ceil(p.keliling_m*1.05);
   return hasil("Plafon PVC","m2",p.luas_m2,[
   ["Panel PVC 0.2x4m",panel,"lembar",panel*harga("panel_pvc"),"luas/0,8 × 1,05",p.luas_m2/0.8*1.05,"lembar"],
   ["Rangka hollow 4m",hollow,"batang",hollow*harga("hollow_4m"),`furring 2,50 + main channel 0,83 = 3,33 m/m² + wall angle keliling ${p.keliling_m} m = ${hollowM.toFixed(2)} m`,+hollowM.toFixed(2),"m"],
   ["Sekrup",sekrup,"pcs",sekrup*harga("sekrup_gypsum"),"8 pcs/m²",p.luas_m2*8,"pcs"],
   ["Lis PVC",lis,"m",lis*harga("lis_pvc"),"keliling × 1,05",p.keliling_m*1.05,"m"]],
   rupiah100(p.luas_m2*harga("upah_plafon_pvc")),"v1.2 koreksi HERMES-1: rangka 3,33 m/m² + wall angle; sekrup klip 8/m²; harga katalog Indonesia");}},
 listrik:{nama:"Instalasi listrik",keahlian:["listrik"],input:[["n_lampu","Titik lampu","number"],["n_stopkontak","Titik stopkontak","number"]],
  hitung(p){const total=p.n_lampu+p.n_stopkontak,grup=total?Math.ceil(total/8):0,saklar=Math.ceil(p.n_lampu*0.5);
   return hasil("Instalasi listrik","titik",total,[
   ["Kabel NYM 2x1.5mm",p.n_lampu*8,"m",p.n_lampu*8*harga("kabel_nym_2x15"),"8 m/titik lampu"],
   ["Kabel NYM 3x2.5mm",p.n_stopkontak*8,"m",p.n_stopkontak*8*harga("kabel_nym_3x25"),"8 m/titik stopkontak"],
   ["Conduit",total*4,"m",total*4*harga("conduit"),"4 m/titik"],
   ["Fitting lampu",p.n_lampu,"pcs",p.n_lampu*harga("fitting_lampu"),"1/titik"],
   ["Saklar",saklar,"pcs",saklar*harga("saklar"),"1 per 2 titik lampu"],
   ["Stopkontak",p.n_stopkontak,"pcs",p.n_stopkontak*harga("stopkontak"),"1/titik"],
   ["Dos",total,"pcs",total*harga("dos"),"1/titik"],
   ["MCB + box",grup,"grup",grup*(harga("mcb")+harga("box_mcb")),"1 grup/8 titik (praktik — bukan pasal PUIL)"]],
   rupiah100(p.n_lampu*harga("upah_titik_lampu"))+rupiah100(p.n_stopkontak*harga("upah_titik_stopkontak")),"ASUMSI; MCB 1 grup/8 titik = praktik, bukan pasal PUIL (v1.2)");}},
 baja_ringan:{nama:"Baja ringan + atap",keahlian:["atap"],input:[["luas_m2","Luas atap (m²)","number"]],
  hitung(p){const kanal=Math.ceil(1.2*p.luas_m2/6),reng=Math.ceil(2.5*p.luas_m2/6),
   sekrup=Math.floor(p.luas_m2*10),genteng=+(1.05*p.luas_m2).toFixed(2);
   return hasil("Baja ringan + atap","m2",p.luas_m2,[
   ["Kanal C 0.75mm 6m",kanal,"batang",kanal*harga("kanal_c_6m"),"1,2 m/m²",1.2*p.luas_m2,"m"],
   ["Reng 6m",reng,"batang",reng*harga("reng_6m"),"2,5 m/m²",2.5*p.luas_m2,"m"],
   ["Sekrup baja",sekrup,"pcs",sekrup*harga("sekrup_baja"),"10 pcs/m²",p.luas_m2*10,"pcs"],
   ["Genteng metal",genteng,"m2",rupiah100(genteng*harga("genteng_metal")),"1,05 m²/m²",genteng,"m2"]],
   rupiah100(p.luas_m2*harga("upah_baja_ringan")),"ASUMSI (pola video baja ringan)");}},
 keramik:{nama:"Keramik/granit lantai",keahlian:["keramik"],
  input:[["luas_m2","Luas lantai (m²)","number"],["ukuran","Ukuran (cm)","select",Object.keys(KERAMIK_DUS).map(k=>[k,k+" cm"])],
         ["wastage_pct","Wastage (0,05 = 5%)","number"],["harga_dus","Harga per dus (Rp, kosong = katalog/asumsi ukuran)","number"],
         ["upah_m2","Upah pasang borongan (Rp/m², kosong = katalog, ASUMSI bisa diubah)","number"]],
  hitung(p){const ukuran=p.ukuran||"60x60",wastage=p.wastage_pct||0.05;
   const [keping,luasKeping]=KERAMIK_DUS[ukuran],m2Dus=keping*luasKeping;
   const dus=Math.ceil(p.luas_m2*(1+wastage)/m2Dus);
   const hargaDus=p.harga_dus||(ukuran==="60x60"?harga("keramik_dus"):KERAMIK_HARGA_DUS[ukuran]);
   const upahM2=p.upah_m2||harga("upah_pasang_keramik");
   return hasil(`Keramik/granit ${ukuran} cm`,"m2",p.luas_m2,[
   [`Keramik ${ukuran}`,dus,"dus",dus*hargaDus,`${keping} keping/dus, ${m2Dus.toFixed(2)} m²/dus, wastage ${wastage*100}%`,+(dus*m2Dus).toFixed(2),"m2"]],
   rupiah100(p.luas_m2*upahM2),
   `keping/dus video surveytopografi; harga dus ${ukuran==="60x60"?"katalog Indonesia":"ASUMSI mesin v1.2"}; upah borongan ${rp(upahM2)}/m² ASUMSI bisa diubah (riset umum Rp60–100rb; mesin v1.2 Rp35rb di bawah rentang); adhesive/nat belum termasuk`);}},
 pengecatan:{nama:"Pengecatan tembok",keahlian:["cat"],
  input:[["luas_m2","Luas dinding dicat (m²)","number"],["lapis","Jumlah lapis","number"],
         ["daya_sebar","Daya sebar (m²/kg/lapis)","select",[["10","10 m²/kg"],["11","11 m²/kg"],["12","12 m²/kg"]]],
         ["plamir","Pakai plamir?","select",[["ya","Ya"],["tidak","Tidak"]]],
         ["plamir_kg_m2","Plamir (kg/m², asumsi)","number"],
         ["upah_m2","Upah borongan (Rp/m², kosong = katalog harga Indonesia)","number"]],
  hitung(p){const lapis=p.lapis||2,daya=+p.daya_sebar||11;
   const catKg=p.luas_m2*lapis/daya,beliKg=Math.ceil(catKg);
   let sisa=beliKg;const kemasan=[];
   [20,5,1].forEach(k=>{const n=Math.floor(sisa/k);if(n){kemasan.push(`${n}×${k}kg`);sisa-=n*k;}});
   const bahan=[["Cat tembok",beliKg,"kg",beliKg*harga("cat_tembok_kg"),
     `${p.luas_m2} m² × ${lapis} lapis ÷ ${daya} m²/kg = ${catKg.toFixed(2)} kg → beli ${kemasan.join(" + ")}`,+catKg.toFixed(2),"kg"]];
   if(p.plamir!=="tidak"){const plamirKg=(p.plamir_kg_m2||0.15)*p.luas_m2,beliPlamir=Math.ceil(plamirKg);
     bahan.push(["Plamir tembok",beliPlamir,"kg",beliPlamir*harga("plamir_kg"),
       `${p.plamir_kg_m2||0.15} kg/m² (ASUMSI, bisa diubah)`,+plamirKg.toFixed(2),"kg"]);}
   const upahM2=p.upah_m2||harga("upah_cat");
   return hasil("Pengecatan tembok","m2",p.luas_m2,bahan,rupiah100(p.luas_m2*upahM2),
    "daya sebar cat 10–12 m²/kg/lapis (Vinilex/Avitex, riset 12 Des 2026); harga cat median survei DKI Rp41.250/kg; upah borongan cat Rp18–40rb/m²");}},
 cat_primer_top:{nama:"Cat primer + top coat (denah v1.2)",keahlian:["cat"],
  input:[["luas_m2","Luas dicat (m²)","number"],
         ["bagian","Bagian","select",[["dinding","Dinding"],["plafon","Plafon"]]],
         ["upah_m2","Upah borongan (Rp/m², kosong = katalog, ASUMSI bisa diubah)","number"]],
  hitung(p){const liter=p.luas_m2*0.27,kaleng=Math.ceil(liter/5);
   const upahM2=p.upah_m2||harga("upah_cat");
   return hasil(`Cat ${p.bagian||"dinding"}`,"m2",p.luas_m2,[
   ["Cat tembok kaleng 5L",kaleng,"kaleng",kaleng*harga("cat_tembok_kaleng_5l"),
    `${liter.toFixed(2)} L (primer 0,09 + top coat 2×0,09 = 0,27 L/m²) → ${kaleng} kaleng`,+liter.toFixed(2),"liter"]],
   rupiah100(p.luas_m2*upahM2),
   `mesin v1.2: primer + 2 top coat 0,27 L/m²; harga kaleng katalog Indonesia (turunan median DKI, kg≈L ASUMSI; mesin asumsi Rp125rb di bawah rentang); upah borongan ${rp(upahM2)}/m² ASUMSI bisa diubah (riset Rp18–40rb; mesin Rp15rb di bawah rentang)`);}},
 pondasi:{nama:"Pondasi batu kali",keahlian:["batu"],
  input:[["panjang_m","Panjang pondasi (m)","number"],["lebar_atas","Lebar atas (m)","number"],
         ["lebar_bawah","Lebar bawah (m)","number"],["tinggi","Tinggi (m)","number"],
         ["harga_m3","Harga pasangan/m³ (Rp)","number"]],
  hitung(p){const penampang=(p.lebar_atas+p.lebar_bawah)/2*p.tinggi;
   const volume=+(penampang*p.panjang_m).toFixed(2),hargaM3=p.harga_m3||854250;
   const biaya=rupiah100(volume*hargaM3);
   return hasil("Pondasi batu kali 1SP:6PP","m3",volume,[
   ["Pasangan batu kali",volume,"m3",biaya,`penampang trapesium ${penampang.toFixed(2)} m² × panjang`,volume,"m3"]],
   0,"drive denahmania: trapesium 0,30/0,70×0,80, Rp854.250/m³ (bisa diubah); biaya pasangan sudah termasuk upah di harga satuan");}},
 pelat_beton:{nama:"Pelat beton K-225",keahlian:["batu","besi"],
  input:[["panjang_m","Panjang (m)","number"],["lebar_m","Lebar (m)","number"],["tebal_cm","Tebal (cm)","number"],
         ["jarak_x_mm","Jarak tulangan X (mm)","number"],["jarak_y_mm","Jarak tulangan Y (mm)","number"],
         ["dia_x_mm","Diameter X (mm)","select",[6,8,10,12].map(d=>[String(d),"Ø"+d])],
         ["dia_y_mm","Diameter Y (mm)","select",[6,8,10,12].map(d=>[String(d),"Ø"+d])],
         ["lapis","Lapis tulangan","number"],
         ["bondek","Bondek","select",Object.keys(BONDEK_MM).map(k=>[k,k])]],
  hitung(p){const luas=p.panjang_m*p.lebar_m,volume=luas*p.tebal_cm/100;
   const adukan=Math.ceil(volume/(0.35*0.85));
   const bondek=+(luas/(BONDEK_MM[p.bondek||"W-1000"]/1000)*1.05).toFixed(2);
   const nx=Math.ceil(p.lebar_m/(p.jarak_x_mm/1000))+1,ny=Math.ceil(p.panjang_m/(p.jarak_y_mm/1000))+1;
   const lapis=p.lapis||1;
   const besi=+(nx*p.panjang_m*lapis*BERAT_BESI[p.dia_x_mm]+ny*p.lebar_m*lapis*BERAT_BESI[p.dia_y_mm]).toFixed(2);
   const bendrat=+(besi*0.025).toFixed(2);
   return hasil("Pelat beton K-225","m2",luas,[
   ["Beton K-225",+volume.toFixed(2),"m3",0,`${adukan} adukan molen (0,35×0,85)`,volume,"m3"],
   ["Bekisting bawah",+luas.toFixed(2),"m2",0,"P×L",luas,"m2"],
   ["Bondek",bondek,"m",0,`lebar efektif ${p.bondek||"W-1000"} ×1,05`,bondek,"m"],
   [`Besi tulangan (${nx} btg Ø${p.dia_x_mm}-${p.jarak_x_mm} + ${ny} btg Ø${p.dia_y_mm}-${p.jarak_y_mm})`,besi,"kg",0,"tabel berat besi SNI video",besi,"kg"],
   ["Kawat bendrat",bendrat,"kg",0,"2,5% berat besi (contoh video)",bendrat,"kg"]],
   0,"drive surveytopografi rumus+tabel SNI; harga bahan/upah TIDAK ada di mesin — kuantitas saja, biaya 0; besi contoh video selisih 5,3% belum terjawab");}},
 bekisting_kolom:{nama:"Bekisting kolom (multiplek + kaso)",keahlian:["batu","kayu"],
  input:[["p_kolom","Lebar kolom sisi 1 / P (m), mis. 0,30","number"],
         ["l_kolom","Lebar kolom sisi 2 / L (m), mis. 0,30","number"],
         ["tinggi_kolom","Tinggi kolom (m)","number"],
         ["jumlah_kolom","Jumlah kolom","number"],
         ["upah_m2","Upah borongan (Rp/m², kosong = katalog, ASUMSI bisa diubah)","number"]],
  hitung(p){const P=+p.p_kolom||0,L=+p.l_kolom||0,tinggi=+p.tinggi_kolom||0,
    jumlah=Math.max(0,Math.round(+p.jumlah_kolom||0));
   const keliling=2*(P+L),luas=+(keliling*tinggi*jumlah).toFixed(2);
   const luasLembar=1.22*2.44;
   const multiplekTeoritis=luas/luasLembar*1.05,multiplek=Math.ceil(multiplekTeoritis);
   // rangka kaso 5x7: tegak jarak 40 cm = luas/0,40 m lari; sabuk mendatar
   // tiap 60 cm tinggi = luas/0,60 m lari; total dibagi batang 4 m.
   const kasoTegak=luas/0.40,kasoMendatar=luas/0.60,kasoM=kasoTegak+kasoMendatar;
   const kaso=Math.ceil(kasoM/4);
   const pakuTeoritis=0.15*luas,paku=Math.ceil(pakuTeoritis);
   const kawatTeoritis=0.10*luas,kawat=Math.ceil(kawatTeoritis);
   const upahM2=p.upah_m2||harga("upah_bekisting_kolom");
   const h=hasil(`Bekisting kolom ${P}×${L} m, tinggi ${tinggi} m, ${jumlah} kolom`,
    "m2",luas,[
   ["Multiplek 1,22x2,44 m",multiplek,"lembar",multiplek*harga("multiplek_122x244"),
    `luas bekisting ${luas} m² ÷ (1,22×2,44=${luasLembar.toFixed(4)} m²/lembar) × 1,05 sisa potong 5% = ${multiplekTeoritis.toFixed(2)} lembar, dibulatkan ke atas`,
    +multiplekTeoritis.toFixed(2),"lembar"],
   ["Kaso 5x7 (4 m)",kaso,"batang",kaso*harga("kaso_5x7_4m"),
    `rangka kaso 5x7 ASUMSI: tegak jarak 40 cm = ${luas}÷0,40=${kasoTegak.toFixed(2)} m + sabuk mendatar tiap 60 cm = ${luas}÷0,60=${kasoMendatar.toFixed(2)} m; total ${kasoM.toFixed(2)} m lari ÷ 4 m/batang, dibulatkan ke atas`,
    +kasoM.toFixed(2),"m"],
   ["Paku",paku,"kg",paku*harga("paku_kg"),
    `0,15 kg/m² × ${luas} m² (ASUMSI bisa diubah lewat harga katalog; koefisien patokan awal)`,
    +pakuTeoritis.toFixed(2),"kg"],
   ["Kawat bendrat",kawat,"kg",kawat*harga("kawat_bendrat_kg"),
    `0,10 kg/m² × ${luas} m² (ASUMSI patokan awal)`,+kawatTeoritis.toFixed(2),"kg"]],
   rupiah100(luas*upahM2),
   `luas bekisting = keliling 2×(${P}+${L})=${keliling.toFixed(2)} m × tinggi ${tinggi} m × ${jumlah} kolom = ${luas} m²; multiplek 122×244 cm + sisa potong 5%; kaso/paku/kawat/upah ASUMSI berlabel bisa diubah di Katalog Harga Indonesia`);
   h.kelilingKolom=+keliling.toFixed(2);h.luasBekisting=luas;
   h.perM2=luas?Math.round(h.total/luas):0;h.upahPerM2=upahM2;return h;}},
 plumbing:{nama:"Plumbing / pipa air bersih & kotor",keahlian:["plumbing"],
  input:[["titik_bersih","Titik air bersih (keran/shower/wastafel)","number"],
         ["titik_kotor","Titik air kotor (kloset/floor drain/wastafel buang)","number"]],
  hitung(p){const bersih=Math.max(0,Math.round(+p.titik_bersih||0)),
    kotor=Math.max(0,Math.round(+p.titik_kotor||0));
   // ASUMSI patokan awal: pipa bersih 6 m/titik, pipa kotor 5 m/titik,
   // fitting 6 pcs/titik bersih + 5 pcs/titik kotor, lem 1 kaleng/10 titik.
   const pipaBersihM=bersih*6,pipaKotorM=kotor*5;
   const batangBersih=Math.ceil(pipaBersihM/4),batangKotor=Math.ceil(pipaKotorM/4);
   const fittingBersih=bersih*6,fittingKotor=kotor*5;
   const lem=Math.ceil((bersih+kotor)/10);
   const bahan=[];
   if(bersih)bahan.push(
    ["Pipa PVC air bersih 1/2 inci (4 m)",batangBersih,"batang",
     batangBersih*harga("pipa_pvc_bersih_4m"),
     `6 m/titik × ${bersih} titik = ${pipaBersihM} m ÷ batang 4 m (ASUMSI)`,pipaBersihM,"m"],
    ["Fitting PVC air bersih",fittingBersih,"pcs",
     fittingBersih*harga("fitting_pvc_bersih"),
     `6 pcs/titik knee/tee/sok (ASUMSI)`,fittingBersih,"pcs"]);
   if(kotor)bahan.push(
    ["Pipa PVC air kotor 3 inci (4 m)",batangKotor,"batang",
     batangKotor*harga("pipa_pvc_kotor_4m"),
     `5 m/titik × ${kotor} titik = ${pipaKotorM} m ÷ batang 4 m (ASUMSI)`,pipaKotorM,"m"],
    ["Fitting PVC air kotor",fittingKotor,"pcs",
     fittingKotor*harga("fitting_pvc_kotor"),
     `5 pcs/titik knee/tee/sok (ASUMSI)`,fittingKotor,"pcs"]);
   if(lem)bahan.push(["Lem PVC",lem,"kaleng",lem*harga("lem_pvc_kaleng"),
     `1 kaleng per 10 titik (ASUMSI)`,+((bersih+kotor)/10).toFixed(2),"kaleng"]);
   return hasil(`Plumbing ${bersih} titik bersih + ${kotor} titik kotor`,
    "titik",bersih+kotor,bahan,
    rupiah100(bersih*harga("upah_titik_air_bersih"))
     +rupiah100(kotor*harga("upah_titik_air_kotor")),
    "ASUMSI patokan awal bisa diubah di Katalog Harga Indonesia: pipa bersih 6 m/titik, kotor 5 m/titik, fitting 6+5 pcs/titik; belum termasuk keran, kloset, floor drain, toren, dan pompa — ukur jalur pipa asli sebelum beli");}},
 ac:{nama:"AC ruangan (PK dari luas)",keahlian:["ac"],
  input:[["panjang_ruang","Panjang ruangan (m)","number"],
         ["lebar_ruang","Lebar ruangan (m)","number"],
         ["jumlah_ruangan","Berapa ruangan seperti ini?","number"],
         ["pipa_per_unit","Panjang pipa AC per unit (m)","number"]],
  hitung(p){const panjang=+p.panjang_ruang||0,lebar=+p.lebar_ruang||0,
    jumlah=Math.max(0,Math.round(+p.jumlah_ruangan||0)),
    pipaPerUnit=+p.pipa_per_unit||5;
   const luas=+(panjang*lebar).toFixed(2);
   const btu=Math.round(luas*500);
   const pilihan=PILIHAN_AC.find(([,kapasitas])=>kapasitas>=btu)
     ||PILIHAN_AC[PILIHAN_AC.length-1];
   const [pk,kapasitas,kunciHarga]=pilihan;
   const pipaM=+(pipaPerUnit*jumlah).toFixed(2);
   const h=hasil(`AC ${labelPK(pk)} PK untuk ruangan ${panjang}×${lebar} m, ${jumlah} unit`,
    "unit",jumlah,[
   [`Unit AC ${labelPK(pk)} PK`,jumlah,"unit",jumlah*harga(kunciHarga),
    `luas ${luas} m² × 500 BTU/m² = ${btu.toLocaleString("id-ID")} BTU/jam → naik ke ${labelPK(pk)} PK (${kapasitas.toLocaleString("id-ID")} BTU/jam)`,
    jumlah,"unit"],
   ["Pipa AC (tembaga + insulasi + kabel)",pipaM,"m",
    rupiah100(pipaM*harga("pipa_ac_per_m")),
    `${pipaPerUnit} m/unit × ${jumlah} unit (ASUMSI jarak indoor-outdoor)`,pipaM,"m"],
   ["Bracket outdoor AC",jumlah,"set",jumlah*harga("bracket_ac_set"),
    "1 set per unit",jumlah,"set"]],
   rupiah100(jumlah*harga("upah_pasang_ac")),
   "kebutuhan kasar 500 BTU/m² (ruangan panas/ramai/kaca besar bisa perlu naik 1 ukuran); harga unit/pipa/bracket/upah ASUMSI bisa diubah di Katalog Harga Indonesia; belum termasuk bobok tembok dan penambahan freon khusus");
   h.luasRuangan=luas;h.btu=btu;h.pk=pk;return h;}},
 besi_tulangan:{nama:"Besi tulangan (batang 12 m + berat)",keahlian:["besi","batu"],
  input:[["diameter_besi","Diameter besi","select",
          [6,8,10,12,13,16,19].map(d=>[String(d),"Ø"+d+" mm"])],
         ["panjang_total","Total panjang besi dibutuhkan (m)","number"]],
  hitung(p){const dia=+p.diameter_besi||10,panjang=+p.panjang_total||0;
   const beratPerM=BERAT_BESI[dia]||0.617;
   const panjangDenganSisa=+(panjang*1.05).toFixed(2);
   const batang=Math.ceil(panjangDenganSisa/12);
   const berat=+(panjang*beratPerM).toFixed(2);
   const bendratTeoritis=+(berat*0.025).toFixed(2);
   const bendrat=Math.ceil(bendratTeoritis);
   const h=hasil(`Besi tulangan Ø${dia}, total ${panjang} m`,"kg",berat,[
   [`Besi tulangan Ø${dia} (12 m)`,batang,"batang",
    batang*harga("besi_batang_"+dia),
    `${panjang} m + sisa potong 5% = ${panjangDenganSisa} m ÷ batang 12 m, dibulatkan ke atas`,
    panjangDenganSisa,"m"],
   ["Kawat bendrat",bendrat,"kg",bendrat*harga("kawat_bendrat_kg"),
    `2,5% berat besi ${berat} kg = ${bendratTeoritis} kg, dibulatkan ke atas`,
    bendratTeoritis,"kg"]],
   rupiah100(berat*harga("upah_rakit_besi_kg")),
   `berat Ø${dia} = ${beratPerM} kg/m (tabel berat besi) × ${panjang} m = ${berat} kg; sisa potong 5% dan bendrat 2,5% ASUMSI; harga batang/upah rakit ASUMSI bisa diubah di Katalog Harga Indonesia`);
   h.beratKg=berat;h.batang=batang;return h;}},
 kayu_kusen:{nama:"Kayu / kusen pintu & jendela",keahlian:["kayu"],
  input:[["kusen_pintu","Kusen pintu (set)","number"],
         ["kusen_jendela","Kusen jendela (set)","number"],
         ["daun_pintu","Daun pintu (unit)","number"]],
  hitung(p){const kp=Math.max(0,Math.round(+p.kusen_pintu||0)),
    kj=Math.max(0,Math.round(+p.kusen_jendela||0)),
    daun=Math.max(0,Math.round(+p.daun_pintu||0));
   const engsel=daun*3;
   const bahan=[];
   if(kp)bahan.push(["Kusen pintu kayu",kp,"set",kp*harga("kusen_pintu_set"),
     "1 set per lubang pintu",kp,"set"]);
   if(kj)bahan.push(["Kusen jendela kayu",kj,"set",kj*harga("kusen_jendela_set"),
     "1 set per lubang jendela, belum termasuk kaca",kj,"set"]);
   if(daun)bahan.push(
    ["Daun pintu kayu",daun,"unit",daun*harga("daun_pintu"),
     "1 unit per pintu",daun,"unit"],
    ["Engsel pintu",engsel,"pcs",engsel*harga("engsel_pintu"),
     "3 pcs per daun pintu (ASUMSI)",engsel,"pcs"],
    ["Kunci + handel pintu",daun,"set",daun*harga("kunci_pintu_set"),
     "1 set per daun pintu",daun,"set"]);
   return hasil(`Kusen pintu ${kp} + kusen jendela ${kj} + daun pintu ${daun}`,
    "unit",kp+kj,bahan,
    rupiah100(kp*harga("upah_pasang_kusen_pintu"))
     +rupiah100(kj*harga("upah_pasang_kusen_jendela"))
     +rupiah100(daun*harga("upah_pasang_daun_pintu")),
    "harga kusen/daun/engsel/kunci dan upah ASUMSI bisa diubah di Katalog Harga Indonesia — beda jenis kayu dan model beda jauh; belum termasuk kaca jendela, cat/finishing, dan tarikan tambahan");}},
 pagar_kanopi:{nama:"Pagar / kanopi las (hollow + atap)",keahlian:["las"],
  input:[["jenis_las","Jenis pekerjaan","select",
          [["kanopi","Kanopi"],["pagar","Pagar"]]],
         ["panjang_las","Panjang (m)","number"],
         ["tinggi_las","Lebar kanopi / tinggi pagar (m)","number"],
         ["penutup_las","Penutup atap (pagar pilih tanpa)","select",
          [["spandek","Spandek"],["polycarbonate","Polycarbonate"],
           ["tanpa","Tanpa penutup"]]]],
  hitung(p){const jenis=p.jenis_las==="pagar"?"pagar":"kanopi";
   const panjang=+p.panjang_las||0,tinggi=+p.tinggi_las||0;
   const luas=+(panjang*tinggi).toFixed(2);
   const penutup=jenis==="pagar"?"tanpa":(p.penutup_las||"spandek");
   // ASUMSI rangka hollow: pagar 3,0 m/m2 (tiang+palang+jeruji rapat),
   // kanopi 2,5 m/m2 (rangka + gording).
   const koefisien=jenis==="pagar"?3.0:2.5;
   const hollowM=+(luas*koefisien).toFixed(2);
   const batang=Math.ceil(hollowM/6);
   const bahan=[["Besi hollow galvanis 4x4 (6 m)",batang,"batang",
     batang*harga("hollow_galvanis_6m"),
     `rangka ${koefisien.toLocaleString("id-ID")} m/m² × ${luas} m² = ${hollowM} m ÷ batang 6 m (ASUMSI kerapatan rangka)`,
     hollowM,"m"]];
   if(penutup!=="tanpa"){
     const luasLembar=penutup==="spandek"?2.4:2.1;
     const lembar=Math.ceil(luas*1.05/luasLembar);
     const sekrup=Math.ceil(luas*8);
     bahan.push(
      [penutup==="spandek"?"Atap spandek":"Atap polycarbonate",lembar,"lembar",
       lembar*harga(penutup==="spandek"?"spandek_lembar":"polycarbonate_lembar"),
       `${luas} m² + tumpang tindih 5% ÷ ${luasLembar.toLocaleString("id-ID")} m²/lembar (ASUMSI)`,
       +(luas*1.05/luasLembar).toFixed(2),"lembar"],
      ["Sekrup roofing",sekrup,"pcs",sekrup*harga("sekrup_roofing"),
       "8 pcs/m² (ASUMSI)",luas*8,"pcs"]);}
   const catTeoritis=+(luas*0.15).toFixed(2),cat=Math.ceil(catTeoritis);
   bahan.push(["Cat besi",cat,"kaleng",cat*harga("cat_besi_kaleng"),
     `0,15 kaleng/m² × ${luas} m² (ASUMSI)`,catTeoritis,"kaleng"]);
   const upahM2=harga(jenis==="pagar"?"upah_las_pagar_m2":"upah_las_kanopi_m2");
   const h=hasil(`${jenis==="pagar"?"Pagar":"Kanopi"} las ${panjang}×${tinggi} m`
     +(penutup==="tanpa"?"":` atap ${penutup}`),
    "m2",luas,bahan,rupiah100(luas*upahM2),
    `luas ${panjang}×${tinggi} = ${luas} m²; rangka hollow, penutup, sekrup, cat, dan upah las ${rp(upahM2)}/m² ASUMSI bisa diubah di Katalog Harga Indonesia; belum termasuk pondasi tiang, roda/rel pagar geser, dan talang air`);
   h.perM2=luas?Math.round(h.total/luas):0;return h;}},
};
function teksKalkulatorWA(h,namaProyek){
  return `Hitungan ${h.pekerjaan}${namaProyek?` — ${namaProyek}`:""}\n`+
   `Volume: ${h.volume} ${h.satuan}\n`+
   h.bahan.map(b=>`- ${b[0]}: beli ${b[1]} ${b[2]} (${rp(b[3])})`).join("\n")+
   `\nMaterial: ${rp(h.material)}\nUpah: ${rp(h.upah)}\nTotal: ${rp(h.total)}`+
   (h.perM2?`\nPer m²: ${rp(h.perM2)}`:"")+
   `\nCatatan: ${h.sumber}`;}
function bangunRAB(items,overheadPct=0.05,profitPct=0.10,ppnPct=0.11){
  const subtotal=items.reduce((s,i)=>s+i.total,0),overhead=rupiah100(subtotal*overheadPct),
  profit=rupiah100((subtotal+overhead)*profitPct),ppn=rupiah100((subtotal+overhead+profit)*ppnPct);
  return {items,subtotal,overhead,profit,ppn,total:rupiah1000(subtotal+overhead+profit+ppn)};}
function bandingRABRAP(rabItems,rapItems){
  const perItem=rabItems.map(item=>{const rap=rapItems.filter(r=>r.rabId===item.id)
    .reduce((s,r)=>s+r.material+r.upah+r.alat+r.transport+r.operasional,0);
    return {pekerjaan:item.pekerjaan,rab:item.total,rap,selisih:item.total-rap};});
  const totalRab=perItem.reduce((s,i)=>s+i.rab,0),totalRap=perItem.reduce((s,i)=>s+i.rap,0);
  return {perItem,totalRab,totalRap,labaRugi:totalRab-totalRap};}

/* ---------- state lokal ---------- */
let S=null, view="dashboard", proyekAktif=null, hasilKalkulator=null;
/* Model pekerja: BIDANG x TINGKAT. Kenek listrik beda tarif
   dengan kenek plafon; tukang/kepala/mandor bidang sama juga beda.
   Patokan tengah upah Jabodetabek riset 12 Des 2026 (rentang di README);
   kenek bawaan 65% tukang bidangnya, kepala 120%, mandor umum 325rb. */
const BIDANG_LIST=["listrik","plafon","batu","keramik","cat","plumbing","kayu",
 "besi","atap","las","ac","umum"];
const LABEL_BIDANG={batu:"sipil/batu",ac:"AC",umum:"umum"};
const TINGKAT_LIST=["kenek","tukang","kepala","mandor"];
const LABEL_TINGKAT={kenek:"Kenek",tukang:"Tukang",kepala:"Kepala tukang",mandor:"Mandor"};
/* Peran hanya 4 : Mandor, Kontraktor, Tukang,
   Owner/Klien. Tukang pilih bidangnya sendiri — bidang bawaan atau
   bidang custom ketik sendiri, tersimpan dan bisa dipakai pekerja,
   tarif, dan pemilih kalkulator. Peran lama "tukang:plafon/listrik"
   dimigrasi jadi Tukang + bidang itu. */
const PERAN_LIST=["mandor","kontraktor","tukang","owner"];
function slugBidang(nama){
  return String(nama||"").trim().toLowerCase()
    .replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");}
function daftarBidangCustom(){
  return (typeof S!=="undefined"&&S&&Array.isArray(S.bidangCustom))
    ?S.bidangCustom:[];}
function daftarBidang(){
  const hasil=[...BIDANG_LIST];
  daftarBidangCustom().forEach(b=>{
    if(b&&b.id&&!hasil.includes(b.id))hasil.push(b.id);});
  return hasil;}
function bidangValid(b){return daftarBidang().includes(b);}
function labelBidang(b){
  if(LABEL_BIDANG[b])return LABEL_BIDANG[b];
  const custom=daftarBidangCustom().find(x=>x.id===b);
  return custom?custom.nama:(b||"umum");}
function tambahBidangCustom(nama){
  nama=String(nama||"").trim();
  const id=slugBidang(nama);
  if(!id)return null;
  if(BIDANG_LIST.includes(id))return {id,nama:labelBidang(id),bawaan:true};
  S.bidangCustom=Array.isArray(S.bidangCustom)?S.bidangCustom:[];
  const ada=S.bidangCustom.find(b=>b.id===id);
  if(ada)return ada;
  const baru={id,nama};
  S.bidangCustom.push(baru);
  // tarif umum bidang custom: ikut patokan umum, bisa diubah di katalog
  S.tarifTemplate=S.tarifTemplate||buatTarifTemplateAwal();
  TINGKAT_LIST.forEach(t=>{
    if(S.tarifTemplate[id+":"+t]==null)
      S.tarifTemplate[id+":"+t]=tarifTemplateUntuk("umum",t);});
  if(S.tarifTemplate[id]==null)
    S.tarifTemplate[id]=S.tarifTemplate[id+":tukang"];
  simpan();return baru;}
function hapusBidangCustom(id){
  if(BIDANG_LIST.includes(id))return false;
  const dipakai=(S.pekerja||[]).some(o=>(o.kombinasi||[])
      .some(k=>k.bidang===id)||o.bidang===id)
    ||S.peranSaya?.bidangTukang===id;
  if(dipakai)return false; // jangan yatimkan pekerja/peran yang memakai
  const n=(S.bidangCustom||[]).length;
  S.bidangCustom=(S.bidangCustom||[]).filter(b=>b.id!==id);
  if(S.bidangCustom.length!==n)simpan();
  return S.bidangCustom.length!==n;}
function migrasiPeranLama(nilai){
  // "tukang:plafon" -> {peran:"tukang",bidangTukang:"plafon"} dst.
  if(nilai&&typeof nilai==="object"){
    const peran=PERAN_LIST.includes(nilai.peran)?nilai.peran:"mandor";
    return {peran,bidangTukang:nilai.bidangTukang||"plafon"};}
  const teks=String(nilai||"mandor");
  if(teks.startsWith("tukang:")){
    const bidang=teks.slice("tukang:".length)||"plafon";
    return {peran:"tukang",bidangTukang:bidang};}
  return {peran:PERAN_LIST.includes(teks)?teks:"mandor",
    bidangTukang:"plafon"};}
function aturPeranSaya(peran,bidangTukang){
  const hasil=migrasiPeranLama(
    peran==="tukang"&&bidangTukang?`tukang:${bidangTukang}`:peran);
  if(bidangTukang)hasil.bidangTukang=bidangTukang;
  S.peranSaya=hasil;simpan();return hasil;}
function bidangTukangSaya(){
  return (typeof S!=="undefined"&&S?.peranSaya?.bidangTukang)||"plafon";}
const TARIF_TUKANG_AWAL={plafon:220000,listrik:230000,batu:190000,kayu:195000,besi:175000,
 keramik:225000,cat:190000,plumbing:230000,atap:200000,las:200000,ac:200000,umum:175000};
const TARIF_INFO={plafon:"Rp180–260rb",listrik:"Rp180–280rb",batu:"sipil Rp160–220rb",
 kayu:"Rp170–220rb",besi:"Rp150–200rb",keramik:"Rp180–270rb",cat:"Rp150–230rb",
 plumbing:"Rp180–280rb",atap:"spesialis ±Rp180–280rb",las:"spesialis ±Rp180–280rb",
 ac:"spesialis ±Rp180–280rb",umum:"kenek Rp120–160rb · mandor Rp250–400rb"};
const bulatRibu=n=>Math.round(n/1000)*1000;
function buatTarifTemplateAwal(){const t={};
  BIDANG_LIST.forEach(b=>{const dasar=TARIF_TUKANG_AWAL[b];
    t[b+":kenek"]=b==="umum"?140000:bulatRibu(dasar*0.65);
    t[b+":tukang"]=dasar;
    t[b+":kepala"]=bulatRibu(dasar*1.2);
    t[b+":mandor"]=b==="umum"?325000:bulatRibu(dasar*1.45);
    t[b]=dasar;}); // kunci lama = tarif tukang (kompatibel data/tes lama)
  t.kenek=140000;t.mandor=325000;return t;}
const TARIF_TEMPLATE_AWAL=buatTarifTemplateAwal();
function bidangDariKeahlian(k){if(k==="sipil")return "batu";
  if(k==="kenek"||k==="mandor"||!bidangValid(k))return "umum";return k;}
function tingkatDariKeahlian(k){return k==="kenek"?"kenek":k==="mandor"?"mandor":"tukang";}
/* Multi-bidang: satu orang bisa punya beberapa kombinasi bidang+tingkat
   (mis. kenek listrik + tukang plafon), tiap kombinasi tarif sendiri:
   dari template bidang+tingkat, atau override per orang. Kombinasi
   pertama = utama; org.bidang/tingkat/tarifHarian selalu cerminan
   kombinasi utama biar data & rekap lama tidak berubah arti.
   Migrasi pekerja lama = satu kombinasi dari bidang+tingkat sekarang. */
const BPJS_IURAN_AWAL=36800; // ASUMSI iuran BPJS Ketenagakerjaan/bulan, bisa diubah
function normalisasiKombinasi(k,org){
  k=k&&typeof k==="object"?k:{};
  const bidang=bidangValid(k.bidang)?k.bidang:"umum";
  const tingkat=TINGKAT_LIST.includes(k.tingkat)?k.tingkat:"tukang";
  const override=k.tarifOverride!=null?!!k.tarifOverride
    :(k.tarifHarian!=null&&+k.tarifHarian>0);
  return {id:k.id||uid(),bidang,tingkat,
    tarifHarian:override?Math.max(0,+k.tarifHarian||0)
      :tarifTemplateUntuk(bidang,tingkat),
    tarifOverride:override,tarifLembur:Math.max(0,+k.tarifLembur||0)};}
function normalisasiPekerja(org){if(!org)return org;
  const lama=org.keahlian||"umum";
  org.bidang=bidangValid(org.bidang)?org.bidang:bidangDariKeahlian(lama);
  org.tingkat=TINGKAT_LIST.includes(org.tingkat)?org.tingkat:tingkatDariKeahlian(lama);
  if(!Array.isArray(org.kombinasi)||!org.kombinasi.length)
    org.kombinasi=[{id:uid(),bidang:org.bidang,tingkat:org.tingkat,
      tarifHarian:org.tarifHarian!=null?+org.tarifHarian:null,
      tarifOverride:org.tarifHarian!=null,tarifLembur:+org.tarifLembur||0}];
  org.kombinasi=org.kombinasi.map(k=>normalisasiKombinasi(k,org));
  const utama=org.kombinasi[0];
  org.bidang=utama.bidang;org.tingkat=utama.tingkat;
  org.tarifHarian=utama.tarifHarian;org.tarifLembur=utama.tarifLembur;
  // keahlian dipertahankan sebagai kunci lama: bidang untuk tukang/kepala,
  // "kenek"/"mandor" untuk umum, biar rekap lama tidak berubah arti.
  org.keahlian=(org.bidang==="umum"&&(org.tingkat==="kenek"||org.tingkat==="mandor"))
    ?org.tingkat:org.bidang;
  // THR sederhana + BPJS Ketenagakerjaan per pekerja
  org.tanggalMulaiKerja=org.tanggalMulaiKerja||"";
  org.thrAktif=!!org.thrAktif;
  org.thrHariKerjaSebulan=+org.thrHariKerjaSebulan>0?+org.thrHariKerjaSebulan:25;
  org.thrManual=org.thrManual!=null&&org.thrManual!==""?Math.max(0,+org.thrManual||0):null;
  org.bpjsTerdaftar=!!org.bpjsTerdaftar;
  org.bpjsNomor=String(org.bpjsNomor||"");
  org.bpjsIuran=org.bpjsIuran!=null?Math.max(0,+org.bpjsIuran||0):BPJS_IURAN_AWAL;
  org.bpjsPotongAktif=!!org.bpjsPotongAktif;
  return org;}
function kombinasiPekerja(org){normalisasiPekerja(org);return org?org.kombinasi:[];}
function labelSemuaKombinasi(org){return kombinasiPekerja(org)
  .map(k=>`${labelBidangTingkat(k.bidang,k.tingkat)} ${rp(k.tarifHarian)}/hari`)
  .join(" · ");}
function cariKombinasi(org,pilihan){
  const daftar=kombinasiPekerja(org);if(!daftar.length)return null;
  if(pilihan==null)return daftar[0];
  if(typeof pilihan==="object")
    return daftar.find(k=>(pilihan.kombinasiId&&k.id===pilihan.kombinasiId)
      ||(k.bidang===pilihan.bidang&&k.tingkat===pilihan.tingkat))||daftar[0];
  return daftar.find(k=>k.id===pilihan)||daftar[0];}
/* THR proporsional masa kerja: >=12 bulan = 1x upah sebulan;
   <12 bulan = masaBulan/12 x upah sebulan. Upah sebulan = tarif harian
   kombinasi utama x hari kerja sebulan (bawaan 25, bisa diubah).
   Nominal bisa diubah manual (thrManual) mengalahkan hitungan. */
function masaKerjaBulan(mulai,acuan){
  if(!mulai||!acuan)return 0;
  const a=new Date(mulai+"T00:00:00"),b=new Date(acuan+"T00:00:00");
  if(isNaN(a)||isNaN(b)||b<a)return 0;
  let bulan=(b.getFullYear()-a.getFullYear())*12+(b.getMonth()-a.getMonth());
  if(b.getDate()<a.getDate())bulan-=1;
  return Math.max(0,bulan);}
function hitungTHR(org,acuan){
  if(!org)return {aktif:false,masaBulan:0,upahSebulan:0,nominal:0,manual:false};
  normalisasiPekerja(org);
  const masaBulan=masaKerjaBulan(org.tanggalMulaiKerja,acuan||hariIni());
  const upahSebulan=Math.round(org.tarifHarian*org.thrHariKerjaSebulan);
  const hitungan=masaBulan>=12?upahSebulan
    :Math.round(upahSebulan*masaBulan/12);
  const manual=org.thrManual!=null;
  return {aktif:org.thrAktif,masaBulan,upahSebulan,
    nominal:manual?org.thrManual:hitungan,hitungan,manual,
    hariKerjaSebulan:org.thrHariKerjaSebulan,tarifHarian:org.tarifHarian};}
/* BPJS: iuran per bulan ASUMSI bisa diubah; potongan masuk slip hanya
   bila terdaftar DAN potong diaktifkan per pekerja, sekali per bulan. */
function potonganBPJS(org){
  if(!org)return 0;normalisasiPekerja(org);
  return org.bpjsTerdaftar&&org.bpjsPotongAktif?org.bpjsIuran:0;}
function labelBidangTingkat(bidang,tingkat){
  const b=labelBidang(bidang),t=LABEL_TINGKAT[tingkat]||"Tukang";
  if(tingkat==="mandor"&&bidang==="umum")return "Mandor";
  if(tingkat==="kenek"&&bidang==="umum")return "Kenek umum";
  return `${t} ${b}`;}
function labelPekerja(org){if(!org)return "-";normalisasiPekerja(org);
  if(org.kombinasi.length>1)return org.kombinasi
    .map(k=>labelBidangTingkat(k.bidang,k.tingkat)).join(" + ");
  return labelBidangTingkat(org.bidang,org.tingkat);}
function labelSnapshot(a,org){
  if(a&&(a.bidangSnapshot||a.tingkatSnapshot))
    return labelBidangTingkat(a.bidangSnapshot||bidangDariKeahlian(a.keahlianSnapshot),
      a.tingkatSnapshot||tingkatDariKeahlian(a.keahlianSnapshot));
  if(a&&a.keahlianSnapshot)return labelBidangTingkat(
    bidangDariKeahlian(a.keahlianSnapshot),tingkatDariKeahlian(a.keahlianSnapshot));
  return org?labelPekerja(org):"-";}
function tarifTemplateUntuk(bidang,tingkat,template){
  const t=template||(typeof S!=="undefined"&&S?S.tarifTemplate:null)||TARIF_TEMPLATE_AWAL;
  const kunci=bidang+":"+tingkat;
  if(t[kunci]!=null)return +t[kunci]||0;
  if(tingkat==="tukang"&&t[bidang]!=null)return +t[bidang]||0;
  if(bidang==="umum"&&tingkat==="kenek"&&t.kenek!=null)return +t.kenek||0;
  if(bidang==="umum"&&tingkat==="mandor"&&t.mandor!=null)return +t.mandor||0;
  if(TARIF_TEMPLATE_AWAL[kunci]!=null)return TARIF_TEMPLATE_AWAL[kunci];
  return TARIF_TEMPLATE_AWAL["umum:"+tingkat]||0;}
function migrasiTarifTemplate(lama){const t={...buatTarifTemplateAwal()};
  if(lama&&typeof lama==="object"){
    BIDANG_LIST.forEach(b=>{if(lama[b]!=null){t[b]=+lama[b]||0;
      if(lama[b+":tukang"]==null)t[b+":tukang"]=+lama[b]||0;}});
    Object.keys(t).forEach(k=>{if(lama[k]!=null)t[k]=+lama[k]||0;});
    Object.keys(lama).forEach(k=>{if(k.includes(":")&&t[k]==null)
      t[k]=+lama[k]||0;}); // tarif bidang custom jangan hilang
    if(lama.kenek!=null&&lama["umum:kenek"]==null)t["umum:kenek"]=+lama.kenek||0;
    if(lama.mandor!=null&&lama["umum:mandor"]==null)t["umum:mandor"]=+lama.mandor||0;
    t.kenek=t["umum:kenek"];t.mandor=t["umum:mandor"];}
  return t;}
function migrasiBidangTingkat(state){
  state.tarifTemplate=migrasiTarifTemplate(state.tarifTemplate);
  (state.pekerja||[]).forEach(normalisasiPekerja);
  (state.absen||[]).forEach(a=>{if(a.bidangSnapshot==null)
      a.bidangSnapshot=bidangDariKeahlian(a.keahlianSnapshot);
    if(a.tingkatSnapshot==null)
      a.tingkatSnapshot=tingkatDariKeahlian(a.keahlianSnapshot);});
  (state.periode||[]).forEach(per=>(per.items||[]).forEach(i=>{
    if(i.bidang==null)i.bidang=bidangDariKeahlian(i.keahlian);
    if(i.tingkat==null)i.tingkat=tingkatDariKeahlian(i.keahlian);
    i.label=i.label||labelBidangTingkat(i.bidang,i.tingkat);
    if(i.thr==null)i.thr=0;if(i.potongBPJS==null)i.potongBPJS=0;
    if(!Array.isArray(i.rincianPerBidang))i.rincianPerBidang=[];}));
  (state.setoranBorong||[]).forEach(x=>{const org=(state.pekerja||[])
    .find(o=>o.id===x.pekerjaId);if(org&&!x.pekerjaLabel)x.pekerjaLabel=labelPekerja(org);});
  (state.punchList||[]).forEach(x=>{const org=(state.pekerja||[])
    .find(o=>o.id===x.penanggungJawabId);
    if(org)x.penanggungJawabLabel=labelPekerja(org);});
  return state;}
function stateKosong(){return {versi:4,ruangan:[],foto:[],harga:{...HARGA_AWAL},tarifTemplate:{...TARIF_TEMPLATE_AWAL},
  hargaJasa:HARGA_JASA_AWAL.map(j=>({...j})),skemaTermin:{...SKEMA_TERMIN_AWAL},
  estimasiCepat:{...ESTIMASI_AWAL},punchList:[],intakeLahan:[],galianTimbunan:[],
  tarifBorong:TARIF_BORONG_AWAL.map(t=>({...t})),setoranBorong:[],gpsTerakhir:null,
  requestMaterial:[],nota:[],kalibrasiDenah:{},bidangCustom:[],
  kontrak:[],hargaToko:[],jadwalKerja:[],catatanHarian:[],alat:[],
  invoiceTermin:[],gantunganUpah:[],ceklistSerahTerima:[],catatanK3:[],
  templatePenawaran:TEMPLATE_PENAWARAN_AWAL.map(t=>({...t})),
  pengaturanPengingat:{hariTermin:7,ambangStok:5},
  tampilan:{tema:"terang",huruf:"biasa"},
  peranSaya:{peran:"mandor",bidangTukang:"plafon"},
  belanjaDicek:{},proyek:[],pekerja:[],absen:[],kasbon:[],
  periode:[],rab:[],rap:[],material:[],stok:[],progres:[],kas:[],termin:[],vendor:[],
  dokumen:[],jadwal:[],borongan:[],demo:false};}
function seedDemo(){ const s=stateKosong(); s.demo=true;
  const senin=seninDari(tambahHari(hariIni(),-7)), pid=uid();
  s.proyek.push({id:pid,nama:"Renovasi Rumah Demo",klien:"Klien Demo (contoh)",lokasi:"Cengkareng, Jakarta Barat",
    nilaiKontrak:250000000,status:"berjalan",hariBayar:5,polaKerja:"senin-jumat",modelLembur:"regulasi",uangMakanPerHari:0,uangTransportPerHari:0,tunjanganTerpisah:false,overheadPct:0.05,profitPct:0.10,ppnPct:0.11,
    gpsLat:-6.155,gpsLng:106.705,gpsRadius:100,durasiMinggu:8,mingguKe:3,realisasiPct:32});
  const org=[["Budi Plafon (demo)","plafon","tukang",200000,0],
             ["Andi Listrik (demo)","listrik","tukang",210000,0],
             ["Joko Kenek (demo)","umum","kenek",125000,0]];
  org.forEach(([nama,bidang,tingkat,tarif,lembur])=>s.pekerja.push(normalisasiPekerja(
    {id:uid(),nama,bidang,tingkat,keahlian:bidang,tarifHarian:tarif,tarifLembur:lembur,aktif:true})));
  // pola biasa: kerja Senin-Jumat, dibayar Sabtu; Sabtu/Minggu tetap
  // tercatat masuk periode minggu yang sama sebagai pecahan/lembur.
  s.pekerja.forEach(p=>{for(let d=0;d<5;d++){const pec=(p.nama.startsWith("Budi")&&d===2)?0.5:1;
    s.absen.push({id:uid(),proyekId:pid,pekerjaId:p.id,tanggal:tambahHari(senin,d),
    status:pec===1?"hadir":"setengah",pecahan:pec,mode:"pecahan",
    tarifSnapshot:p.tarifHarian,keahlianSnapshot:p.keahlian,bidangSnapshot:p.bidang,tingkatSnapshot:p.tingkat,
    lemburJam:(p.nama.startsWith("Budi")&&d===1)?2:0});}});
  const andi=s.pekerja[1];
  s.absen.push({id:uid(),proyekId:pid,pekerjaId:andi.id,tanggal:tambahHari(senin,5),
    status:"hadir",pecahan:1,mode:"pecahan",tarifSnapshot:andi.tarifHarian,
    keahlianSnapshot:andi.keahlian,bidangSnapshot:andi.bidang,tingkatSnapshot:andi.tingkat,lemburJam:0,catatan:"kerja Sabtu (akhir pekan)"});
  s.kasbon.push({id:uid(),proyekId:pid,pekerjaId:s.pekerja[0].id,tanggal:tambahHari(senin,2),
    jumlah:300000,sisa:300000,keterangan:"Kasbon demo"});
  H=s.harga;
  [[KALKULATOR.plafon_gypsum.hitung({luas_m2:36,keliling_m:24}),"finishing"],
   [KALKULATOR.listrik.hitung({n_lampu:8,n_stopkontak:6}),"mep"],
   [KALKULATOR.dinding_bata.hitung({luas_m2:20,sisi_plester:2}),"struktur"]]
   .forEach(([h,kategori])=>{const id=uid();
     s.rab.push({id,proyekId:pid,kategori,pekerjaan:h.pekerjaan,satuan:h.satuan,volume:h.volume,total:h.total,sumber:h.sumber,bahan:h.bahan,material:h.material,upah:h.upah});
     s.rap.push({id:uid(),proyekId:pid,rabId:id,pekerjaan:h.pekerjaan,material:h.material,upah:h.upah,alat:0,transport:50000,operasional:0});});
  const mid=uid(); s.material.push({id:mid,nama:"Board gypsum 1.2x2.4m",satuan:"lembar",harga:88000,stokMinimum:5});
  s.stok.push({id:uid(),proyekId:pid,materialId:mid,tanggal:senin,jenis:"masuk",jumlah:20,
    pemasok:"Toko Demo (contoh)",suratJalan:"SJ-DEMO-001",hargaSatuan:88000});
  s.stok.push({id:uid(),proyekId:pid,materialId:mid,tanggal:tambahHari(senin,3),jenis:"keluar",jumlah:13});
  s.progres.push({id:uid(),proyekId:pid,tanggal:tambahHari(senin,5),item:"Plafon ruang tamu",persen:60,cuaca:"cerah",kendala:"",foto:[]});
  s.termin.push({id:uid(),proyekId:pid,nama:"Termin 1 (DP 30%)",persen:30,jumlah:75000000,status:"lunas",tanggalJatuhTempo:senin});
  s.termin.push({id:uid(),proyekId:pid,nama:"Termin 2 contoh (demo)",persen:25,jumlah:62500000,status:"belum",tanggalJatuhTempo:tambahHari(hariIni(),3)});
  s.kas.push({id:uid(),proyekId:pid,tanggal:senin,jenis:"masuk",jumlah:75000000,keterangan:"DP demo"});
  s.ruangan=ruanganDemo(pid);
  s.punchList=[
   {id:uid(),proyekId:pid,ruangan:"Ruang tamu (demo)",lantai:"Lantai 1",judul:"Cat dinding belang, perlu lapis ulang (demo)",
    keparahan:"ringan",status:"terbuka",tanggal:senin,fotoDataUrl:"",
    penanggungJawabId:s.pekerja[0].id,penanggungJawabNama:s.pekerja[0].nama},
   {id:uid(),proyekId:pid,ruangan:"Kamar (demo)",lantai:"Lantai 1",judul:"Nat keramik belum rapi di sudut (demo)",
    keparahan:"sedang",status:"dikerjakan",tanggal:senin,fotoDataUrl:"",
    penanggungJawabId:"mandor",penanggungJawabNama:"Mandor"}];
  // contoh setoran borong demo: Budi plafon 12 m2, belum dibayar
  const tb=s.tarifBorong.find(t=>t.id==="borong-plafon");
  s.setoranBorong.push({id:uid(),proyekId:pid,pekerjaId:s.pekerja[0].id,
    pekerjaNama:s.pekerja[0].nama,tarifId:tb.id,pekerjaan:tb.nama,satuan:tb.satuan,
    hargaSnapshot:tb.harga,jumlah:12,total:12*tb.harga,tanggal:tambahHari(senin,3),terbayar:false});
  // contoh batch3: intake lahan persegi 10x10 + segmen galian/timbunan demo
  s.intakeLahan.push({id:uid(),proyekId:pid,nama:"Lahan contoh (demo)",
    sisiAB:10,sisiBC:10,sisiCD:10,sisiDA:10,diagonal:14.1421,
    catatanBatas:"Batas contoh: patok lama di sudut (demo)",
    catatanBanjir:"Belum pernah banjir menurut warga (demo, wajib cek sendiri)",
    catatanAkses:"Akses truk contoh lewat jalan depan (demo)",
    programRuang:[{id:uid(),nama:"Ruang tamu",luas:20},{id:uid(),nama:"Kamar",luas:12}],
    hargaPerM2:6000000,luasBangunan:100,toleransiPct:15,tanggal:senin});
  s.galianTimbunan.push(
    {id:uid(),proyekId:pid,nama:"Galian pondasi contoh (demo)",jenis:"galian",
     panjang:10,lebar:2,dalam:1.5},
    {id:uid(),proyekId:pid,nama:"Timbunan urugan contoh (demo)",jenis:"timbunan",
     panjang:8,lebar:3,dalam:0.5});
  s.proyek[0].hargaGalianM3=75000;
  s.requestMaterial.push({id:uid(),proyekId:pid,materialId:mid,
    namaMaterial:"Board gypsum 1.2x2.4m",satuan:"lembar",jumlah:10,
    keperluan:"Plafon kamar kurang (demo)",peminta:"Budi Plafon (demo)",
    tanggal:hariIni(),status:"menunggu",hargaPerkiraan:88000,
    jumlahDiterima:0,riwayat:[{status:"menunggu",tanggal:hariIni(),
      catatan:"Request dibuat (demo)"}]});
  s.kontrak.push({id:uid(),proyekId:pid,pihakPertama:"Klien Demo (contoh)",
    pihakKedua:"Pemborong Contoh",pekerjaan:"Renovasi rumah contoh (demo)",
    nilai:250000000,dpPersen:30,terminTeks:"25% progres 50%, 25% progres 80%, 20% serah terima (demo)",
    garansiHari:90,tanggal:senin,status:"berjalan"});
  s.hargaToko.push(
    {id:uid(),materialId:mid,namaMaterial:"Board gypsum 1.2x2.4m",toko:"Toko Contoh A (demo)",harga:88000,satuan:"lembar",tanggal:senin,kunciHarga:"board_gypsum"},
    {id:uid(),materialId:mid,namaMaterial:"Board gypsum 1.2x2.4m",toko:"Toko Contoh B (demo)",harga:82000,satuan:"lembar",tanggal:senin,kunciHarga:"board_gypsum"});
  s.jadwalKerja.push({id:uid(),pekerjaId:s.pekerja[0].id,proyekId:pid,
    tanggal:hariIni(),catatan:"Plafon ruang tamu (demo)"});
  s.catatanHarian.push({id:uid(),proyekId:pid,tanggal:hariIni(),
    cuaca:"cerah",kondisiCuaca:"cerah",jamHilang:0,
    pekerjaan:"Pasang plafon ruang tamu (demo)",kendala:"",fotoDataUrl:""});
  s.invoiceTermin.push({id:uid(),proyekId:pid,nomor:"INV-DEMO-001",
    nilai:30000000,tanggal:senin,jatuhTempo:tambahHari(hariIni(),3),
    terminKe:2,dibayar:10000000,status:"sebagian",
    riwayatBayar:[{tanggal:senin,jumlah:10000000}]});
  s.gantunganUpah.push({id:uid(),pekerjaId:s.pekerja[0].id,proyekId:pid,
    jumlah:1100000,sisa:1100000,tanggal:senin,
    tanggalLepas:tambahHari(hariIni(),30),
    catatan:"Hak minggu pertama ditahan (demo)",status:"ditahan",
    tanggalDilepas:""});
  s.ceklistSerahTerima.push({id:uid(),proyekId:pid,bidang:"keramik",
    ruangan:"Kamar mandi (demo)",tanggal:hariIni(),catatan:"",
    item:templateCeklist("keramik").map((c,i)=>
      buatItemCeklist(c,i===0?"lolos":"belum"))});
  s.catatanK3.push({id:uid(),proyekId:pid,tanggal:hariIni(),
    kejadian:"Tersandung kabel di area kerja (demo)",
    korban:"Pekerja contoh (demo)",
    tindakan:"Area dibersihkan, kabel dirapikan (demo)",
    bpjsTerdaftar:false,
    peringatan:"⚠️ korban belum terdaftar BPJS Jakon"});
  s.alat.push({id:uid(),nama:"Bor impact (demo)",pemilik:"Mandor contoh",
    proyekId:pid,lokasi:"gudang proyek",kondisi:"baik"});
  // tandai catatan demo supaya bisa dihapus tanpa menyentuh data user;
  // katalog/template bawaan bukan data demo, jangan ditandai.
  const BUKAN_DEMO=["templatePenawaran","tarifBorong","hargaJasa",
    "bidangCustom"];
  Object.keys(s).forEach(k=>{
    if(Array.isArray(s[k])&&!BUKAN_DEMO.includes(k))
      s[k].forEach(x=>{if(x&&typeof x==="object")x.demo=true;});});
  return s;}
/* Hapus data demo saja: proyek demo + catatan bertanda demo + catatan
   di dalam proyek demo (data lama sebelum ada tanda demo). Proyek,
   pekerja, dan catatan buatan user di luar proyek demo tetap aman.
   Pekerja/material demo yang masih dipakai catatan user dipertahankan. */
function hapusDataDemo(state){
  state=state||S;
  const proyekDemo=(state.proyek||[]).filter(p=>p.demo
    ||(state.demo&&/demo/i.test((p.nama||"")+" "+(p.klien||""))));
  const idDemo=new Set(proyekDemo.map(p=>p.id));
  const adaTanda=Object.values(state).some(v=>Array.isArray(v)
    &&v.some(x=>x&&x.demo===true));
  if(!proyekDemo.length&&!adaTanda&&!state.demo)
    return {adaDemo:false,dihapus:0,proyekDihapus:0,
      sisaProyek:(state.proyek||[]).filter(p=>!p.terhapus).length};
  const BUKAN_DEMO=["templatePenawaran","tarifBorong","hargaJasa",
    "bidangCustom"];
  let dihapus=0;
  // material yang hanya dipakai proyek demo (data lama tanpa tanda)
  const materialDemo=new Set();
  ["stok","requestMaterial","hargaToko"].forEach(k=>
    (state[k]||[]).forEach(x=>{
      if(x&&(x.demo||idDemo.has(x.proyekId))&&x.materialId)
        materialDemo.add(x.materialId);}));
  Object.keys(state).forEach(k=>{
    if(!Array.isArray(state[k])||BUKAN_DEMO.includes(k)
      ||k==="pekerja"||k==="material")return;
    const sebelum=state[k].length;
    state[k]=state[k].filter(x=>!(x&&(x.demo===true
      ||idDemo.has(x.proyekId)
      ||(state.demo&&/\(demo\)/i.test(String(x.nama||""))))));
    dihapus+=sebelum-state[k].length;});
  // pekerja/material: hapus hanya bila tidak dipakai catatan tersisa
  const sisaTeks=JSON.stringify(Object.fromEntries(
    Object.entries(state).filter(([k])=>k!=="pekerja"&&k!=="material")));
  [["pekerja",x=>x.demo===true
      ||(state.demo&&/\(demo\)/i.test(String(x.nama||"")))],
   ["material",x=>x.demo===true||materialDemo.has(x.id)]]
   .forEach(([k,adalahDemo])=>{
    if(!Array.isArray(state[k]))return;
    const sebelum=state[k].length;
    state[k]=state[k].filter(x=>{
      if(!adalahDemo(x))return true;
      if(x.id&&sisaTeks.includes(x.id)){delete x.demo;return true;}
      return false;});
    dihapus+=sebelum-state[k].length;});
  state.demo=false;
  if(state===S){
    if(idDemo.has(proyekAktif)||!S.proyek.some(p=>p.id===proyekAktif))
      proyekAktif=S.proyek.find(p=>!p.terhapus)?.id||null;
    simpan();}
  return {adaDemo:true,dihapus,proyekDihapus:proyekDemo.length,
    sisaProyek:(state.proyek||[]).filter(p=>!p.terhapus).length};}
function ruanganDemo(pid){return [
 {id:uid(),proyekId:pid,nama:"Ruang tamu (demo)",panjang:4,lebar:3,tinggi:3,
  pintu:1,jendela:1,lebarPintu:0.9,tinggiPintu:2.1,lebarJendela:1.2,tinggiJendela:1.2,
  jenisDinding:"hebel_10",ukuranKeramik:"60x60",hargaDus:0,plafon:"gypsum",catDinding:true,catPlafon:true,lampu:2,stopkontak:2,sumberDimensi:"manual",terkonfirmasi:true},
 {id:uid(),proyekId:pid,nama:"Kamar (demo)",panjang:3,lebar:3,tinggi:3,
  pintu:1,jendela:1,lebarPintu:0.9,tinggiPintu:2.1,lebarJendela:1.2,tinggiJendela:1.2,
  jenisDinding:"hebel_10",ukuranKeramik:"60x60",hargaDus:0,plafon:"gypsum",catDinding:true,catPlafon:true,lampu:2,stopkontak:2,sumberDimensi:"manual",terkonfirmasi:true}];}
/* IndexedDB key-value, fallback localStorage */
const idb={db:null,
 buka(){return new Promise(res=>{try{const r=indexedDB.open("bangunku",1);
   r.onupgradeneeded=()=>r.result.createObjectStore("kv");
   r.onsuccess=()=>{idb.db=r.result;res(true)};r.onerror=()=>res(false);}catch(e){res(false)}})},
 get(k){return new Promise(res=>{if(!idb.db)return res(localStorage.getItem(k));
   const q=idb.db.transaction("kv").objectStore("kv").get(k);
   q.onsuccess=()=>res(q.result??localStorage.getItem(k));q.onerror=()=>res(localStorage.getItem(k));})},
 set(k,v){try{localStorage.setItem(k,v);}catch(e){/* kuota penuh (foto) — IndexedDB tetap simpan */}
   if(idb.db)idb.db.transaction("kv","readwrite").objectStore("kv").put(v,k);}};
async function muatState(){ await idb.buka(); const mentah=await idb.get("bangunku-state");
  S=mentah?{...stateKosong(),...JSON.parse(mentah)}:seedDemo();
  migrasiBidangTingkat(S); S.belanjaDicek=S.belanjaDicek||{};
  S.ruangan=S.ruangan||[]; S.foto=S.foto||[]; S.punchList=S.punchList||[];
  S.intakeLahan=S.intakeLahan||[]; S.galianTimbunan=S.galianTimbunan||[];
  S.requestMaterial=S.requestMaterial||[];
  S.nota=S.nota||[]; S.kalibrasiDenah=S.kalibrasiDenah||{};
  S.bidangCustom=S.bidangCustom||[];
  S.kontrak=S.kontrak||[];S.hargaToko=S.hargaToko||[];
  S.jadwalKerja=S.jadwalKerja||[];S.catatanHarian=S.catatanHarian||[];
  S.alat=S.alat||[];migrasiLapanganV4(S);
  if(!S.templatePenawaran||!S.templatePenawaran.length)
    S.templatePenawaran=TEMPLATE_PENAWARAN_AWAL.map(t=>({...t}));
  S.pengaturanPengingat={hariTermin:7,ambangStok:5,...(S.pengaturanPengingat||{})};
  S.tampilan={tema:"terang",huruf:"biasa",...(S.tampilan||{})};
  S.peranSaya=migrasiPeranLama(S.peranSaya||S.peran||"mandor");
  S.stok=S.stok||[]; // gerakan lama tanpa pemasok/surat jalan/harga tetap terbaca
  if(!S.tarifBorong||!S.tarifBorong.length)S.tarifBorong=TARIF_BORONG_AWAL.map(t=>({...t}));
  S.setoranBorong=S.setoranBorong||[]; S.gpsTerakhir=S.gpsTerakhir||null;
  if(!S.hargaJasa||!S.hargaJasa.length)S.hargaJasa=HARGA_JASA_AWAL.map(j=>({...j}));
  S.skemaTermin={...SKEMA_TERMIN_AWAL,...(S.skemaTermin||{})};
  S.estimasiCepat={...ESTIMASI_AWAL,...(S.estimasiCepat||{})};
  S.harga={...HARGA_AWAL,...(S.harga||{})};
  if(S.demo){S.harga={...HARGA_AWAL};S.tarifTemplate=buatTarifTemplateAwal();
    S.hargaJasa=HARGA_JASA_AWAL.map(j=>({...j}));S.skemaTermin={...SKEMA_TERMIN_AWAL};
    S.estimasiCepat={...ESTIMASI_AWAL};
    if(!S.ruangan.length&&S.proyek[0])S.ruangan=ruanganDemo(S.proyek[0].id);}
  H=S.harga; proyekAktif=S.proyek[0]?.id||null; simpan(); }
function simpan(){ H=S.harga; idb.set("bangunku-state",JSON.stringify(S)); }
const peran=()=>(typeof S!=="undefined"&&S?.peranSaya?.peran)
  ||migrasiPeranLama($("#pilihPeran")?.value).peran;
const internal=()=>["mandor","kontraktor"].includes(peran());
const proyek=()=>S.proyek.find(p=>p.id===proyekAktif&&!p.terhapus)||S.proyek.find(p=>!p.terhapus);
const namaPekerja=id=>S.pekerja.find(p=>p.id===id)?.nama||"-";
const pekerjaAktif=o=>!!o&&!o.terhapus&&o.aktif!==false;
const pekerjaTerdaftar=()=>S.pekerja.filter(o=>!o.terhapus);
function fmtTanggalID(tgl){const d=new Date(tgl+"T00:00:00");
  if(isNaN(d))return tgl||"-";
  const hari=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
  const bulan=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${hari[d.getDay()]}, ${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;}
const KEAHLIAN_LIST=[...BIDANG_LIST,"sipil","kenek","mandor"]; // kunci lama
const LABEL_KEAHLIAN={batu:"sipil/batu",sipil:"sipil",ac:"AC"};
const labelKeahlian=k=>LABEL_KEAHLIAN[k]||k;
const fmtHari=n=>String(Math.round((+n||0)*100)/100).replace(".",",");
function pecahanAbsen(a){if(a.pecahan!=null&&a.pecahan!=="")return +a.pecahan||0;
  return {hadir:1,setengah:0.5,absen:0}[a.status]??0;} // data lama
function tarifAbsen(a,org){return a.tarifSnapshot!=null?+a.tarifSnapshot:(org?.tarifHarian||0);}
function statusDariPecahan(pec){return pec<=0?"absen":pec<1?"setengah":"hadir";}
function buatAbsen(org,tanggal,pecahan,extra={}){const set=pengaturanGajian();
  const gps=(typeof S!=="undefined"&&S?.gpsTerakhir&&S.gpsTerakhir.proyekId===proyekAktif
    &&S.gpsTerakhir.tanggal===tanggal)?{...S.gpsTerakhir}:null;
  // bidang yang dikerjakan hari itu: extra.kombinasiId / bidang+tingkat,
  // bawaan kombinasi utama. Snapshot menyimpan bidang+tingkat+tarif.
  const komb=cariKombinasi(org,extra.kombinasiId
    ||(extra.bidangSnapshot?{bidang:extra.bidangSnapshot,
        tingkat:extra.tingkatSnapshot}:null));
  const {kombinasiId:_abaikan,...sisaExtra}=extra;
  return {id:uid(),proyekId:proyekAktif,...(gps?{gps}:{}),
  pekerjaId:org.id,tanggal,status:statusDariPecahan(pecahan),pecahan,mode:"pecahan",
  tarifSnapshot:komb?komb.tarifHarian:org.tarifHarian,
  keahlianSnapshot:komb?((komb.bidang==="umum"
    &&(komb.tingkat==="kenek"||komb.tingkat==="mandor"))
    ?komb.tingkat:komb.bidang):org.keahlian,
  bidangSnapshot:komb?komb.bidang:org.bidang,
  tingkatSnapshot:komb?komb.tingkat:org.tingkat,
  kombinasiIdSnapshot:komb?komb.id:null,lemburJam:0,
  tunjanganSnapshot:set.tunjanganTerpisah&&pecahan>0
    ?Math.round(Math.min(pecahan,1)*(set.uangMakanPerHari+set.uangTransportPerHari)):0,
  ...sisaExtra};}
function pecahanDariJam(jamMasuk,jamPulang,istirahatJam=0,jamStandar=7){
  const keMenit=t=>{const m=/^(\d{1,2}):(\d{2})$/.exec(t||"");return m?(+m[1])*60+(+m[2]):null;};
  const masuk=keMenit(jamMasuk);let pulang=keMenit(jamPulang);
  const standar=+jamStandar||7;
  if(masuk==null||pulang==null||standar<=0)return null;
  if(pulang<=masuk)pulang+=24*60; // shift malam lewat tengah malam
  const jamBersih=Math.max(0,(pulang-masuk)/60-(+istirahatJam||0));
  return {jamBersih:Math.round(jamBersih*100)/100,
    pecahan:Math.round(jamBersih/standar*4)/4,jamStandar:standar};}
function reguPerKeahlian(){const grup={};
  S.pekerja.filter(pekerjaAktif).forEach(org=>{normalisasiPekerja(org);
    [...new Set(org.kombinasi.map(k=>k.bidang))].forEach(bidang=>
      (grup[bidang]=grup[bidang]||[]).push(org));});
  return Object.keys(grup).sort((a,b)=>BIDANG_LIST.indexOf(a)-BIDANG_LIST.indexOf(b))
   .map(k=>{const anggota=grup[k].slice().sort((a,b)=>
      TINGKAT_LIST.indexOf(b.tingkat)-TINGKAT_LIST.indexOf(a.tingkat)
      ||a.nama.localeCompare(b.nama));
     const perTingkat={};anggota.forEach(o=>perTingkat[o.tingkat]=(perTingkat[o.tingkat]||0)+1);
     return {keahlian:k,bidang:k,anggota,perTingkat,jumlah:anggota.length,
       totalTarif:anggota.reduce((t,o)=>t+(o.kombinasi
         .find(x=>x.bidang===k)?.tarifHarian||o.tarifHarian||0),0)};});}
const POLA_GAJIAN=["senin-jumat","senin-sabtu","dua-mingguan"];
function pengaturanGajian(p=proyek()){return {
  polaKerja:POLA_GAJIAN.includes(p?.polaKerja)?p.polaKerja:"senin-jumat",
  modelLembur:["datar","regulasi","pecahan"].includes(p?.modelLembur)?p.modelLembur:"regulasi",
  uangMakanPerHari:+p?.uangMakanPerHari||0,uangTransportPerHari:+p?.uangTransportPerHari||0,
  tunjanganTerpisah:!!p?.tunjanganTerpisah};}
const labelPola=p=>({ "senin-sabtu":"Kerja Senin-Sabtu, bayar Sabtu sore",
  "dua-mingguan":"Gajian 2 mingguan, bayar Sabtu minggu kedua",
  "senin-jumat":"Kerja Senin-Jumat, bayar Sabtu"})[pengaturanGajian(p).polaKerja];
/* Batas periode dari tanggal mana pun di dalamnya. 2 mingguan: Senin awal
   periode dijangkar tetap (Senin 2024-01-01 + kelipatan 14 hari) supaya
   tanggal di minggu kedua tidak membuat periode tumpang tindih. */
function batasPeriodeGajian(p,tanggal){
  const set=pengaturanGajian(p),senin=seninDari(tanggal);
  if(set.polaKerja==="dua-mingguan"){
    const jangkar=new Date("2024-01-01T00:00:00");
    const selisihHari=Math.round((new Date(senin+"T00:00:00")-jangkar)/864e5);
    const mulai=tambahHari("2024-01-01",Math.floor(selisihHari/14)*14);
    return {mulai,kerjaSelesai:tambahHari(mulai,11),
      selesai:tambahHari(mulai,13),tanggalBayar:tambahHari(mulai,12),
      polaKerja:set.polaKerja};}
  return {mulai:senin,
    kerjaSelesai:tambahHari(senin,set.polaKerja==="senin-sabtu"?5:4),
    selesai:tambahHari(senin,6),
    tanggalBayar:tambahHari(senin,p?.hariBayar??5),polaKerja:set.polaKerja};}
const LABEL_MODEL_LEMBUR={datar:"per jam datar (upah/7)",regulasi:"regulasi 1,5x jam pertama, 2x berikutnya",pecahan:"konversi pecahan hari"};
function hitungUpahAbsen(a,org,p=proyek()){const set=pengaturanGajian(p);
  const pec=pecahanAbsen(a),tarif=tarifAbsen(a,org);
  let lemburJam=+a.lemburJam||0,lemburRp=0,pecahanEfektif=pec;
  // anti dobel: pecahan 1,5/2 sudah termasuk lembur malam, jangan tambah jam lagi
  if(pec>1)lemburJam=0;
  if(lemburJam>0){
    if(set.modelLembur==="pecahan"){
      const tambah=Math.round(lemburJam/7*4)/4;
      pecahanEfektif=Math.round((pec+tambah)*100)/100;
      lemburRp=Math.round(tambah*tarif);
    }else if(org?.tarifLembur)lemburRp=Math.round(lemburJam*org.tarifLembur);
    else if(set.modelLembur==="datar")lemburRp=Math.round(lemburJam*tarif/7);
    else lemburRp=Math.round((Math.min(lemburJam,1)*1.5+Math.max(0,lemburJam-1)*2)*tarif/7);
  }
  const subtotal=Math.round(tarif*pec);
  const tunjangan=a.tunjanganSnapshot!=null?+a.tunjanganSnapshot:
    (set.tunjanganTerpisah&&pec>0?Math.round(Math.min(pec,1)*(set.uangMakanPerHari+set.uangTransportPerHari)):0);
  return {pecahan:pec,pecahanEfektif,tarif,subtotal,lemburJam,lemburRp,tunjangan,
    total:subtotal+lemburRp+tunjangan,modelLembur:set.modelLembur};}
function hakTerkumpul(proyekId,pekerjaId){
  const org=S.pekerja.find(x=>x.id===pekerjaId),p=S.proyek.find(x=>x.id===proyekId);
  const hak=S.absen.filter(a=>a.proyekId===proyekId&&a.pekerjaId===pekerjaId)
    .reduce((t,a)=>t+hitungUpahAbsen(a,org,p).total,0);
  const dibayar=S.periode.filter(x=>x.proyekId===proyekId&&x.status==="terbayar")
    .reduce((t,x)=>t+x.items.filter(i=>i.pekerjaId===pekerjaId)
      .reduce((u,i)=>u+i.sisaBayar,0),0);
  const kasbonSisa=S.kasbon.filter(k=>k.proyekId===proyekId&&k.pekerjaId===pekerjaId)
    .reduce((t,k)=>t+k.sisa,0);
  return {hak,dibayar,kasbonSisa,plafon:Math.max(0,hak-dibayar-kasbonSisa)};}
function slipBarisWA(i){const nama=i.nama||namaPekerja(i.pekerjaId);
  const perBidang=(i.rincianPerBidang||[]).length>1
    ?"\n"+i.rincianPerBidang.map(g=>
      `  ${g.label}: ${fmtHari(g.hari)} hari, upah ${rp(g.upah)}`).join("\n"):"";
  const campur=(i.rincianPerBidang||[]).length>1;
  const rinci=(i.rincian||[]).map(r=>`  ${r.tanggal}: ${campur&&r.label?r.label+" · ":""}${fmtHari(r.pecahan)} hari x ${rp(r.tarif)} = ${rp(r.subtotal)}`+
    (r.lemburJam?` + lembur ${r.lemburJam} jam ${rp(r.lemburRp)}`:"")+
    (r.tunjangan?` + makan/transport ${rp(r.tunjangan)}`:"")).join("\n");
  return `- ${nama} (${i.label||labelBidangTingkat(i.bidang||bidangDariKeahlian(i.keahlian),i.tingkat||tingkatDariKeahlian(i.keahlian))}): ${fmtHari(i.hariHadir)} hari, kotor ${rp(i.upahKotor)}`+
    (i.thr?`, THR +${rp(i.thr)}`:"")+
    `, kasbon -${rp(i.potongKasbon)}`+
    (i.potongBPJS?`, potongan BPJS Ketenagakerjaan -${rp(i.potongBPJS)}`:"")+
    `, bersih dibayar ${rp(i.sisaBayar)}`+perBidang+
    (rinci?"\n"+rinci:"");}
function slipHTML(i){return `<details><summary>Slip ${esc(i.nama||namaPekerja(i.pekerjaId))} (${esc(i.label||labelBidangTingkat(i.bidang||bidangDariKeahlian(i.keahlian),i.tingkat||tingkatDariKeahlian(i.keahlian)))}) — bersih <strong class="rp">${rp(i.sisaBayar)}</strong></summary>
  ${(i.rincianPerBidang||[]).length>1?`<p class="besar"><strong>Rincian per bidang:</strong><br>${i.rincianPerBidang.map(g=>`${esc(g.label)}: ${fmtHari(g.hari)} hari, upah <span class="rp">${rp(g.upah)}</span>`).join("<br>")}</p>`:""}
  ${tabel(["Tanggal","Bidang hari itu","Pecahan","Tarif snapshot","Subtotal","Lembur"],(i.rincian||[]).map(r=>
   `<tr><td>${r.tanggal}${r.akhirPekan?' <span class="badge">akhir pekan</span>':""}</td>
    <td>${esc(r.label||"-")}</td><td>${fmtHari(r.pecahan)} hari</td>
    <td class="kanan">${rp(r.tarif)}</td><td class="kanan">${rp(r.subtotal)}</td>
    <td>${r.lemburJam?`${r.lemburJam} jam · ${rp(r.lemburRp)}`:"-"}${r.tunjangan?`<br>+ makan/transport ${rp(r.tunjangan)}`:""}</td></tr>`).join(""))}
  <div class="label-nilai"><span>Upah kotor</span><span class="nilai">${rp(i.upahKotor)}</span></div>
  ${i.thr?`<div class="label-nilai"><span>THR (tambah)</span><span class="nilai">+${rp(i.thr)}</span></div>`:""}
  <div class="label-nilai"><span>Potong kasbon</span><span class="nilai">−${rp(i.potongKasbon)}</span></div>
  ${i.potongBPJS?`<div class="label-nilai"><span>Potongan BPJS Ketenagakerjaan (pengurang terpisah)</span><span class="nilai">−${rp(i.potongBPJS)}</span></div>`:""}
  <div class="label-nilai"><span><strong>Bersih dibayar</strong></span><span class="nilai">${rp(i.sisaBayar)}</span></div>
  </details>`;}

/* ---------- bayar mingguan (client) ---------- */
function hitungBayarMingguan(proyekId,mingguMulai){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek(),set=pengaturanGajian(p);
  const batas=batasPeriodeGajian(p,mingguMulai);
  const senin=batas.mulai,minggu=batas.selesai,kerjaSelesai=batas.kerjaSelesai;
  // idempoten + anti tumpang tindih (ganti pola tidak dobel potong kasbon)
  const lama=S.periode.find(x=>x.proyekId===proyekId
    &&senin<=x.mingguSelesai&&minggu>=x.mingguMulai);
  if(lama)return lama;
  const periode={id:uid(),proyekId,mingguMulai:senin,kerjaSelesai,
    mingguSelesai:minggu,tanggalBayar:batas.tanggalBayar,
    pola:labelPola(p),polaKerja:set.polaKerja,modelLembur:set.modelLembur,
    status:"draft",items:[],totalKewajiban:0,
    audit:[{aksi:"dihitung",tanggal:hariIni(),catatan:""}]};
  const pekerjaIds=[...new Set(S.absen.filter(a=>a.proyekId===proyekId&&a.tanggal>=senin&&a.tanggal<=minggu).map(a=>a.pekerjaId))];
  pekerjaIds.forEach(pid=>{const org=S.pekerja.find(x=>x.id===pid);let hari=0,lembur=0,kotor=0,tunjangan=0;
    const rincian=[],perBidang={};
    S.absen.filter(a=>a.proyekId===proyekId&&a.pekerjaId===pid&&a.tanggal>=senin&&a.tanggal<=minggu)
      .sort((a,b)=>a.tanggal.localeCompare(b.tanggal))
      .forEach(a=>{const h=hitungUpahAbsen(a,org,p);
        hari+=h.pecahanEfektif;lembur+=h.lemburJam;kotor+=h.total;tunjangan+=h.tunjangan;
        const bidang=a.bidangSnapshot||org?.bidang||bidangDariKeahlian(a.keahlianSnapshot);
        const tingkat=a.tingkatSnapshot||org?.tingkat||tingkatDariKeahlian(a.keahlianSnapshot);
        const label=labelBidangTingkat(bidang,tingkat);
        const kunci=bidang+":"+tingkat;
        perBidang[kunci]=perBidang[kunci]||{bidang,tingkat,label,hari:0,upah:0};
        perBidang[kunci].hari=Math.round((perBidang[kunci].hari+h.pecahanEfektif)*100)/100;
        perBidang[kunci].upah+=h.total;
        rincian.push({tanggal:a.tanggal,pecahan:h.pecahan,pecahanEfektif:h.pecahanEfektif,
          tarif:h.tarif,subtotal:h.subtotal,lemburJam:h.lemburJam,lemburRp:h.lemburRp,
          tunjangan:h.tunjangan,mode:a.mode||"lama",bidang,tingkat,label,
          jamMasuk:a.jamMasuk||null,jamPulang:a.jamPulang||null,
          jamBersih:a.jamBersih??null,akhirPekan:a.tanggal>kerjaSelesai});});
    /* THR sekali setahun (gajian pertama sesudah diaktifkan di tahun
       bayar itu) dan iuran BPJS sekali sebulan, supaya gajian mingguan/
       2 mingguan tidak memotong/menambah berulang-ulang. */
    const tahunBayar=periode.tanggalBayar.slice(0,4),bulanBayar=periode.tanggalBayar.slice(0,7);
    const thrInfo=org?hitungTHR(org,periode.tanggalBayar):null;
    const thr=thrInfo&&thrInfo.aktif&&thrInfo.nominal>0
      &&!S.periode.some(x=>x.proyekId===proyekId
        &&String(x.tanggalBayar||"").startsWith(tahunBayar)
        &&x.items.some(i=>i.pekerjaId===pid&&(+i.thr||0)>0))
      ?thrInfo.nominal:0;
    let potongBPJS=org?potonganBPJS(org):0;
    if(potongBPJS>0&&S.periode.some(x=>x.proyekId===proyekId
        &&String(x.tanggalBayar||"").startsWith(bulanBayar)
        &&x.items.some(i=>i.pekerjaId===pid&&(+i.potongBPJS||0)>0)))
      potongBPJS=0;
    potongBPJS=Math.min(potongBPJS,kotor+thr); // bersih tidak negatif
    let sisaUpah=kotor+thr-potongBPJS,potong=0;
    S.kasbon.filter(k=>k.proyekId===proyekId&&k.pekerjaId===pid&&k.sisa>0&&k.tanggal<=minggu)
      .sort((a,b)=>a.tanggal.localeCompare(b.tanggal)).forEach(kb=>{
        if(sisaUpah<=0)return;const ambil=Math.min(kb.sisa,sisaUpah);
        kb.sisa-=ambil;potong+=ambil;sisaUpah-=ambil;});
    if(org)normalisasiPekerja(org);
    const rincianPerBidang=Object.values(perBidang)
      .sort((a,b)=>BIDANG_LIST.indexOf(a.bidang)-BIDANG_LIST.indexOf(b.bidang)
        ||TINGKAT_LIST.indexOf(a.tingkat)-TINGKAT_LIST.indexOf(b.tingkat));
    const label=rincianPerBidang.length>1
      ?rincianPerBidang.map(g=>g.label).join(" + ")
      :(org?labelPekerja(org):"-");
    periode.items.push({pekerjaId:pid,nama:org?.nama||"-",keahlian:org?.keahlian||"-",
      bidang:org?.bidang||"umum",tingkat:org?.tingkat||"tukang",
      label,
      hariHadir:Math.round(hari*100)/100,lemburJam:lembur,upahKotor:kotor,
      tunjangan,thr,potongBPJS,potongKasbon:potong,
      sisaBayar:kotor+thr-potong-potongBPJS,status:"belum",rincian,
      rincianPerBidang});
    periode.totalKewajiban+=kotor+thr-potong-potongBPJS;});
  periode.items.sort((a,b)=>(a.keahlian||"").localeCompare(b.keahlian||"")||a.nama.localeCompare(b.nama));
  S.periode.push(periode);simpan();return periode;}

/* ---------- batch1 video baru: penawaran WA, estimasi cepat,
   punch-list, laba proyek (ekstraksi mandorinpro/qsservices/conspact/
   zettbos/kantikontraktor 12 Des 2026) ---------- */
/* daftar harga jasa terpasang — sekali isi, bisa diubah; keramik Rp185rb/m2
   contoh video mandorinpro, sisanya ASUMSI patokan awal, ubah sesuai hargamu */
const HARGA_JASA_AWAL=[
 {id:"jasa-keramik",nama:"Pasang keramik (jasa + material)",satuan:"m²",harga:185000},
 {id:"jasa-plafon-gypsum",nama:"Plafon gypsum terpasang",satuan:"m²",harga:150000},
 {id:"jasa-plafon-pvc",nama:"Plafon PVC terpasang",satuan:"m²",harga:190000},
 {id:"jasa-cat",nama:"Cat tembok (primer + 2 lapis)",satuan:"m²",harga:70000},
 {id:"jasa-dinding-hebel",nama:"Dinding hebel + plester + acian",satuan:"m²",harga:250000},
 {id:"jasa-atap-baja",nama:"Atap baja ringan terpasang",satuan:"m²",harga:275000},
 {id:"jasa-listrik",nama:"Titik listrik (lampu/stopkontak)",satuan:"titik",harga:250000}];
const SKEMA_TERMIN_AWAL={dp:30,termin2:25,termin3:25,termin4:15,retensi:5,berlakuHari:14};
/* harga dasar per m2 ASUMSI kasar Jabodetabek, BUKAN harga AHSP resmi —
   ubah sesuai daerah/spesifikasi; faktor wilayah IKK bawaan 1,00 Jabodetabek */
const ESTIMASI_AWAL={standar:4500000,menengah:6000000,premium:8500000,ikk:1};
const LABEL_SPESIFIKASI={standar:"Standar",menengah:"Menengah",premium:"Premium"};

function hitungPenawaran({nama,satuan,harga,panjang,lebar,skema}){
  const sk={...SKEMA_TERMIN_AWAL,...(skema||{})};
  const volume=+(((+panjang||0)*(+lebar||0))).toFixed(2);
  const total=Math.round(volume*(+harga||0));
  const tahap=[["DP (uang muka)",sk.dp],["Termin 2",sk.termin2],
    ["Termin 3",sk.termin3],["Termin 4",sk.termin4],
    ["Retensi (ditahan s/d masa pemeliharaan selesai)",sk.retensi]];
  const termin=tahap.map(([n,persen])=>({nama:n,persen:+persen||0,
    jumlah:Math.round(total*(+persen||0)/100)}));
  const totalPersen=termin.reduce((t,x)=>t+x.persen,0);
  return {nama,satuan:satuan||"m²",harga:+harga||0,panjang:+panjang||0,lebar:+lebar||0,
    volume,total,termin,totalPersen,berlakuHari:+sk.berlakuHari||14,
    skemaValid:totalPersen===100};}
function teksPenawaran(h,namaProyek,klien){
  return `Penawaran harga${namaProyek?` — ${namaProyek}`:""}${klien?`\nUntuk: ${klien}`:""}\n`+
   `Pekerjaan: ${h.nama}\nUkuran: ${h.panjang} x ${h.lebar} = ${h.volume} ${h.satuan}\n`+
   `Harga: ${rp(h.harga)}/${h.satuan}\nTotal: ${rp(h.total)}\n`+
   `Pembayaran bertahap:\n`+
   h.termin.map(t=>`- ${t.nama} ${t.persen}%: ${rp(t.jumlah)}`).join("\n")+
   `\nPenawaran berlaku ${h.berlakuHari} hari. Terima kasih.`;}

function hitungEstimasiCepat({luas,lantai,spesifikasi,hargaDasar,ikk,budgetKlien}){
  const luasTotal=+(((+luas||0)*(+lantai||1))).toFixed(2);
  const faktor=+ikk||1,dasar=(+hargaDasar||0)*faktor;
  const aman=Math.round(luasTotal*dasar);
  const minimum=Math.round(aman*0.85),ideal=Math.round(aman*1.15);
  const budget=+budgetKlien||0;
  return {luas:+luas||0,lantai:+lantai||1,luasTotal,spesifikasi:spesifikasi||"standar",
    hargaDasar:+hargaDasar||0,ikk:faktor,hargaPerM2:Math.round(dasar),
    minimum,aman,ideal,budgetKlien:budget,
    realistis:budget<=0||budget>=minimum,
    kekurangan:budget>0?Math.max(0,minimum-budget):0};}

/* punch-list / defect per ruangan (conspact) */
const LABEL_KEPARAHAN={ringan:"Ringan",sedang:"Sedang",berat:"Berat"};
const LABEL_STATUS_PUNCH={terbuka:"Terbuka",dikerjakan:"Sedang dikerjakan",selesai:"Selesai"};
function tambahPunchList(data,fotoDataUrl=""){
  const pjId=data.penanggungJawabId||"";
  const item={id:uid(),proyekId:data.proyekId||proyekAktif,
    ruangan:(data.ruangan||"").trim()||"Tanpa ruangan",
    lantai:(data.lantai||"").trim(),
    penanggungJawabId:pjId,
    penanggungJawabNama:data.penanggungJawabNama||
      (pjId==="mandor"?"Mandor":pjId?namaPekerja(pjId):"Belum ditugaskan"),
    penanggungJawabLabel:pjId&&pjId!=="mandor"
      ?labelPekerja(S.pekerja.find(o=>o.id===pjId)):"Mandor",
    judul:(data.judul||"").trim(),keparahan:LABEL_KEPARAHAN[data.keparahan]?data.keparahan:"ringan",
    status:LABEL_STATUS_PUNCH[data.status]?data.status:"terbuka",
    tanggal:data.tanggal||hariIni(),fotoDataUrl:fotoDataUrl||data.fotoDataUrl||""};
  S.punchList.push(item);simpan();return item;}
function ubahStatusPunch(id,status){
  const item=S.punchList.find(x=>x.id===id);
  if(!item||!LABEL_STATUS_PUNCH[status])return null;
  item.status=status;simpan();return item;}
function namaPenanggungPunch(x){return x.penanggungJawabNama||
  (x.penanggungJawabId==="mandor"?"Mandor":x.penanggungJawabId?namaPekerja(x.penanggungJawabId):"Belum ditugaskan");}
function tugaskanPunch(id,penanggungJawabId){
  const item=S.punchList.find(x=>x.id===id);if(!item)return null;
  item.penanggungJawabId=penanggungJawabId||"";
  item.penanggungJawabNama=penanggungJawabId==="mandor"?"Mandor"
    :penanggungJawabId?namaPekerja(penanggungJawabId):"Belum ditugaskan";
  item.penanggungJawabLabel=penanggungJawabId&&penanggungJawabId!=="mandor"
    ?labelPekerja(S.pekerja.find(o=>o.id===penanggungJawabId)):"Mandor";
  simpan();return item;}
function ringkasanPunch(proyekId,filter="semua",filterPenanggung=""){
  const semua=S.punchList.filter(x=>x.proyekId===proyekId);
  const perStatus={terbuka:0,dikerjakan:0,selesai:0},perRuangan={},perPenanggung={};
  semua.forEach(x=>{perStatus[x.status]=(perStatus[x.status]||0)+1;
    const r=perRuangan[x.ruangan]=perRuangan[x.ruangan]||{total:0,belumSelesai:0};
    r.total++;if(x.status!=="selesai")r.belumSelesai++;
    const kunci=x.penanggungJawabId||"belum";
    const pj=perPenanggung[kunci]=perPenanggung[kunci]||
      {nama:namaPenanggungPunch(x),total:0,terbuka:0,dikerjakan:0,selesai:0,belumSelesai:0};
    pj.total++;pj[x.status]=(pj[x.status]||0)+1;
    if(x.status!=="selesai")pj.belumSelesai++;});
  const daftar=semua.filter(x=>(filter==="semua"||x.status===filter)
      &&(!filterPenanggung||(x.penanggungJawabId||"belum")===filterPenanggung))
    .slice().sort((a,b)=>(a.status==="selesai")-(b.status==="selesai")||
      a.ruangan.localeCompare(b.ruangan));
  return {total:semua.length,perStatus,perRuangan,perPenanggung,daftar,
    belumSelesai:perStatus.terbuka+perStatus.dikerjakan};}

/* laba proyek sederhana (zettbos) + alarm budget vs prediksi akhir (PFC
   kantikontraktor). Pemasukan = termin lunas (kalau belum ada, kas masuk).
   Material = RAP material. Upah = gajian periode terbayar. Pengeluaran
   lain = RAP alat/transport/operasional + kas keluar kategori "lain".
   Kas keluar umum/material/upah tidak dihitung lagi biar tidak dobel. */
function hitungLabaProyek(proyekId){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek();
  const terminLunas=S.termin.filter(t=>t.proyekId===proyekId&&t.status==="lunas")
    .reduce((t,x)=>t+x.jumlah,0);
  const kasMasuk=S.kas.filter(k=>k.proyekId===proyekId&&k.jenis==="masuk")
    .reduce((t,k)=>t+k.jumlah,0);
  const pemasukan=terminLunas||kasMasuk;
  const rap=S.rap.filter(r=>r.proyekId===proyekId);
  const material=rap.reduce((t,r)=>t+(r.material||0),0);
  const rapUpah=rap.reduce((t,r)=>t+(r.upah||0),0);
  const rapLain=rap.reduce((t,r)=>t+(r.alat||0)+(r.transport||0)+(r.operasional||0),0);
  const upahTerbayar=S.periode.filter(x=>x.proyekId===proyekId&&x.status==="terbayar")
    .reduce((t,x)=>t+(x.totalKewajiban||0),0);
  const kasLain=S.kas.filter(k=>k.proyekId===proyekId&&k.jenis==="keluar"&&k.kategori==="lain")
    .reduce((t,k)=>t+k.jumlah,0);
  const pengeluaranLain=rapLain+kasLain;
  const upahBorongTerbayar=(S.setoranBorong||[])
    .filter(x=>x.proyekId===proyekId&&x.terbayar).reduce((t,x)=>t+x.total,0);
  const totalKeluar=material+upahTerbayar+upahBorongTerbayar+pengeluaranLain;
  const budgetRAB=bangunRAB(S.rab.filter(r=>r.proyekId===proyekId),
    p?.overheadPct,p?.profitPct,p?.ppnPct).total;
  const prediksiAkhir=material+Math.max(rapUpah,upahTerbayar+upahBorongTerbayar)+pengeluaranLain;
  return {pemasukan,sumberPemasukan:terminLunas?"termin lunas":"kas masuk",
    material,upahTerbayar,upahBorongTerbayar,pengeluaranLain,rapLain,kasLain,rapUpah,
    totalKeluar,sisa:pemasukan-totalKeluar,budgetRAB,prediksiAkhir,
    persenTerpakai:budgetRAB?Math.round(totalKeluar/budgetRAB*100):0,
    alarm:budgetRAB>0&&prediksiAkhir>budgetRAB,
    selisihBudget:budgetRAB-prediksiAkhir};}


/* ---------- batch2 video baru: gaji borong setoran, GPS absensi,
   laporan cetak/CSV, Kurva S (abdulhakimfibergl/ardyanix2/arsitekflow/
   civilstudio22 12 Des 2026) ---------- */
/* tarif borong contoh awal ASUMSI upah jasa saja per satuan hasil kerja —
   ubah sesuai kesepakatan borong di proyekmu */
const TARIF_BORONG_AWAL=[
 {id:"borong-keramik",nama:"Pasang keramik",satuan:"m²",harga:60000},
 {id:"borong-plafon",nama:"Pasang plafon gypsum",satuan:"m²",harga:50000},
 {id:"borong-cat",nama:"Cat tembok",satuan:"m²",harga:20000},
 {id:"borong-hebel",nama:"Pasang hebel + plester",satuan:"m²",harga:55000},
 {id:"borong-bata",nama:"Pasang bata merah + plester",satuan:"m²",harga:60000},
 {id:"borong-listrik",nama:"Titik listrik",satuan:"titik",harga:75000}];
function tambahTarifBorong({nama,satuan,harga}){
  const t={id:uid(),nama:(nama||"").trim(),satuan:(satuan||"m²").trim()||"m²",
    harga:+harga||0};
  if(!t.nama||t.harga<=0)return null;
  S.tarifBorong.push(t);simpan();return t;}
function ubahTarifBorong(id,{nama,satuan,harga}={}){
  const t=S.tarifBorong.find(x=>x.id===id);if(!t)return null;
  if(nama!=null&&String(nama).trim())t.nama=String(nama).trim();
  if(satuan!=null&&String(satuan).trim())t.satuan=String(satuan).trim();
  if(harga!=null&&+harga>=0)t.harga=+harga;
  simpan();return t;}
function hapusTarifBorong(id){
  const sebelum=S.tarifBorong.length;
  S.tarifBorong=S.tarifBorong.filter(x=>x.id!==id);
  if(S.tarifBorong.length!==sebelum)simpan();
  return S.tarifBorong.length!==sebelum;}
function catatSetoranBorong({proyekId,pekerjaId,tarifId,jumlah,tanggal,terbayar}){
  const org=S.pekerja.find(x=>x.id===pekerjaId);
  const t=S.tarifBorong.find(x=>x.id===tarifId);
  const j=+jumlah||0;
  if(!org||org.terhapus||!t||j<=0)return null;
  normalisasiPekerja(org);
  const item={id:uid(),proyekId:proyekId||proyekAktif,pekerjaId,
    pekerjaNama:org.nama,pekerjaLabel:labelPekerja(org),
    bidangSnapshot:org.bidang,tingkatSnapshot:org.tingkat,
    tarifId,pekerjaan:t.nama,satuan:t.satuan,
    hargaSnapshot:t.harga,jumlah:j,total:Math.round(j*t.harga),
    tanggal:tanggal||hariIni(),terbayar:!!terbayar};
  S.setoranBorong.push(item);simpan();return item;}
function tandaiSetoranTerbayar(id,terbayar=true){
  const item=S.setoranBorong.find(x=>x.id===id);if(!item)return null;
  item.terbayar=!!terbayar;simpan();return item;}
function rekapBorongMingguan(proyekId,tanggalDalamMinggu){
  const senin=seninDari(tanggalDalamMinggu||hariIni());
  const sabtu=tambahHari(senin,5); // Senin-Sabtu, bayar Sabtu
  const daftar=S.setoranBorong.filter(x=>x.proyekId===proyekId
      &&x.tanggal>=senin&&x.tanggal<=sabtu)
    .slice().sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  const perOrang={};
  daftar.forEach(x=>{const r=perOrang[x.pekerjaId]=perOrang[x.pekerjaId]||
      {pekerjaId:x.pekerjaId,nama:x.pekerjaNama||namaPekerja(x.pekerjaId),
       label:x.pekerjaLabel||"",
       total:0,terbayar:0,belumBayar:0,setoran:[]};
    r.total+=x.total;if(x.terbayar)r.terbayar+=x.total;else r.belumBayar+=x.total;
    r.setoran.push(x);});
  const baris=Object.values(perOrang).sort((a,b)=>a.nama.localeCompare(b.nama));
  return {senin,sabtu,tanggalBayar:sabtu,daftar,baris,
    total:baris.reduce((t,r)=>t+r.total,0),
    totalTerbayar:baris.reduce((t,r)=>t+r.terbayar,0),
    totalBelumBayar:baris.reduce((t,r)=>t+r.belumBayar,0)};}
function teksRekapBorongWA(rekap,namaProyek){
  return `Rekap gaji borong setoran ${namaProyek||""}\n`+
   `Senin ${rekap.senin} s/d Sabtu ${rekap.sabtu} (bayar Sabtu)\n`+
   (rekap.baris.map(r=>`- ${r.nama}${r.label?` (${r.label})`:""}: ${rp(r.total)}`+
     r.setoran.map(x=>`\n  ${x.tanggal} ${x.pekerjaan} ${fmtHari(x.jumlah)} ${x.satuan} x ${rp(x.hargaSnapshot)} = ${rp(x.total)}${x.terbayar?" (sudah dibayar)":""}`).join("")
    ).join("\n")||"Belum ada setoran minggu ini.")+
   `\nTotal borong minggu ini: ${rp(rekap.total)}`+
   `\nSudah dibayar: ${rp(rekap.totalTerbayar)} · Belum: ${rp(rekap.totalBelumBayar)}`;}

/* absensi GPS geofence — tanpa selfie wajib; izin lokasi dari user */
function jarakMeter(lat1,lng1,lat2,lng2){
  const R=6371000,rad=d=>d*Math.PI/180;
  const dLat=rad(lat2-lat1),dLng=rad(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(rad(lat1))*Math.cos(rad(lat2))*Math.sin(dLng/2)**2;
  return Math.round(2*R*Math.asin(Math.sqrt(a)));}
function cekGPSProyek(lat,lng,p=proyek()){
  if(p?.gpsLat==null||p?.gpsLng==null||lat==null||lng==null)
    return {ok:false,alasan:"Titik proyek belum diatur",jarak:null,dalamRadius:false};
  const jarak=jarakMeter(+p.gpsLat,+p.gpsLng,+lat,+lng);
  const radius=+p.gpsRadius||100;
  return {ok:true,jarak,radius,dalamRadius:jarak<=radius,
    lat:+lat,lng:+lng};}
function catatGPSAbsen(proyekId,tanggal,lat,lng){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek();
  const hasil=cekGPSProyek(lat,lng,p);
  if(!hasil.ok)return {...hasil,ditandai:0};
  const gps={proyekId,tanggal,lat:hasil.lat,lng:hasil.lng,
    jarak:hasil.jarak,radius:hasil.radius,dalamRadius:hasil.dalamRadius,
    waktu:new Date().toISOString()};
  S.gpsTerakhir=gps;
  let ditandai=0;
  S.absen.filter(a=>a.proyekId===proyekId&&a.tanggal===tanggal)
    .forEach(a=>{a.gps={...gps};ditandai++;});
  simpan();
  return {...hasil,ditandai};}

/* laporan cetak + CSV (Excel) */
const csvSel=v=>{const t=String(v??"");
  return /[";\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;};
const keCSV=baris=>baris.map(r=>r.map(csvSel).join(";")).join("\r\n");
function csvRAB(proyekId){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek();
  const items=S.rab.filter(r=>r.proyekId===proyekId);
  const rab=bangunRAB(items,p?.overheadPct,p?.profitPct,p?.ppnPct);
  return keCSV([["RAB",p?.nama||""],["Pekerjaan","Kategori","Volume","Satuan","Total (Rp)"],
   ...items.map(i=>[i.pekerjaan,i.kategori||"",i.volume,i.satuan,i.total]),
   ["Subtotal","","","",rab.subtotal],["Overhead","","","",rab.overhead],
   ["Profit","","","",rab.profit],["PPN","","","",rab.ppn],
   ["TOTAL RAB","","","",rab.total]]);}
function csvGajian(proyekId){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek();
  const baris=[["Rekap gajian",p?.nama||""],
   ["Minggu mulai","Bayar Sabtu","Pekerja","Bidang/tingkat","Hari","Lembur (jam)",
    "Upah kotor (Rp)","THR (Rp)","Potong kasbon (Rp)",
    "Potongan BPJS Ketenagakerjaan (Rp)","Dibayar (Rp)","Status periode"]];
  S.periode.filter(x=>x.proyekId===proyekId)
    .sort((a,b)=>a.mingguMulai.localeCompare(b.mingguMulai))
    .forEach(per=>per.items.forEach(i=>baris.push([per.mingguMulai,per.tanggalBayar,
      i.nama||namaPekerja(i.pekerjaId),i.label||labelKeahlian(i.keahlian||""),
      i.hariHadir,i.lemburJam,i.upahKotor,i.thr||0,i.potongKasbon,
      i.potongBPJS||0,i.sisaBayar,per.status])));
  const borong=rekapBorongMingguan(proyekId,hariIni());
  baris.push([],["Gaji borong setoran minggu ini",borong.senin+" s/d "+borong.sabtu],
   ["Tanggal","Pekerja","Pekerjaan","Jumlah","Satuan","Harga (Rp)","Total (Rp)","Sudah dibayar"],
   ...borong.daftar.map(x=>[x.tanggal,x.pekerjaNama,x.pekerjaan,x.jumlah,x.satuan,
     x.hargaSnapshot,x.total,x.terbayar?"ya":"belum"]));
  return keCSV(baris);}
function laporanCetakHTML(jenis,idKontrak){
  const p=proyek();if(!p)return "<h1>Belum ada proyek</h1>";
  if(jenis==="foto-progress"){
    const filter=(typeof window!=="undefined"&&window._filterFotoProgress)||"";
    const daftar=daftarFotoProgress(p.id,filter);
    return `<h1>Laporan Foto Pekerjaan — ${esc(p.nama)}</h1>
     <p>Klien: ${esc(p.klien||"-")} · Lokasi: ${esc(p.lokasi||"-")} ·
      dicetak ${fmtTanggalID(hariIni())}${filter?` · pekerjaan: ${esc(filter)}`:""}</p>`+
     (daftar.length?daftar.map(f=>`<div style="page-break-inside:avoid;margin-bottom:18px">
       <h2>${esc(f.pekerjaan)} — tahap ${f.tahap}%</h2>
       <img src="${f.dataUrl}" alt="Foto ${esc(f.pekerjaan)} tahap ${f.tahap}%"
        style="max-width:100%;height:auto">
       <p>${f.keterangan?esc(f.keterangan)+"<br>":""}${fmtWaktuID(f.waktu||f.tanggal)}</p></div>`).join("")
      :"<p>Belum ada foto laporan.</p>");}
  if(jenis==="gajian"){
    const daftar=S.periode.filter(x=>x.proyekId===p.id)
      .sort((a,b)=>b.mingguMulai.localeCompare(a.mingguMulai));
    const borong=rekapBorongMingguan(p.id,hariIni());
    return `<h1>Rekap Gajian — ${esc(p.nama)}</h1>
     <p>${labelPola(p)} · dicetak ${fmtTanggalID(hariIni())}</p>`+
     (daftar.map(per=>`<h2>Minggu ${per.mingguMulai} s/d ${per.kerjaSelesai||""} · bayar Sabtu ${per.tanggalBayar}</h2>`+
       tabel(["Pekerja","Bidang/tingkat","Hari","Kotor","THR","Kasbon","BPJS","Dibayar"],
        per.items.map(i=>`<tr><td>${esc(i.nama||namaPekerja(i.pekerjaId))}</td>
         <td>${esc(i.label||labelKeahlian(i.keahlian||""))}</td><td>${fmtHari(i.hariHadir)}</td>
         <td class="kanan">${rp(i.upahKotor)}</td><td class="kanan">${i.thr?"+"+rp(i.thr):"-"}</td>
         <td class="kanan">−${rp(i.potongKasbon)}</td>
         <td class="kanan">${i.potongBPJS?"−"+rp(i.potongBPJS):"-"}</td>
         <td class="kanan"><strong>${rp(i.sisaBayar)}</strong></td></tr>`).join(""))+
       `<p><strong>Total kewajiban mandor: ${rp(per.totalKewajiban)}</strong> · status ${per.status}</p>`).join("")
      ||"<p>Belum ada periode gajian.</p>")+
     `<h2>Gaji borong setoran minggu ini (${borong.senin} s/d ${borong.sabtu})</h2>`+
     (borong.baris.length?tabel(["Pekerja","Total borong","Sudah dibayar","Belum"],
       borong.baris.map(r=>`<tr><td>${esc(r.nama)}</td><td class="kanan">${rp(r.total)}</td>
        <td class="kanan">${rp(r.terbayar)}</td><td class="kanan">${rp(r.belumBayar)}</td></tr>`).join(""))
      :"<p>Belum ada setoran borong minggu ini.</p>");}
  if(jenis==="kontrak"){
    const k=(S.kontrak||[]).find(x=>x.id===idKontrak)
      ||(S.kontrak||[]).filter(x=>x.proyekId===p.id)[0];
    return k?kontrakCetakHTML(k,p.nama):"<h1>Belum ada kontrak/SPK</h1>";}
  if(jenis==="catatan-harian")return catatanHarianCetakHTML(p.id,p.nama);
  if(jenis==="invoice"){
    const inv=(S.invoiceTermin||[]).find(x=>x.id===idKontrak)
      ||(S.invoiceTermin||[]).filter(x=>x.proyekId===p.id)[0];
    return invoiceCetakHTML(inv,p.nama);}
  if(jenis==="ceklist"){
    const ck=(S.ceklistSerahTerima||[]).find(x=>x.id===idKontrak)
      ||(S.ceklistSerahTerima||[]).filter(x=>x.proyekId===p.id)[0];
    return ceklistCetakHTML(ck,p.nama);}
  const items=S.rab.filter(r=>r.proyekId===p.id);
  const rab=bangunRAB(items,p.overheadPct,p.profitPct,p.ppnPct);
  return `<h1>RAB — ${esc(p.nama)}</h1>
   <p>Klien: ${esc(p.klien||"-")} · Lokasi: ${esc(p.lokasi||"-")} · dicetak ${fmtTanggalID(hariIni())}</p>`+
   tabel(["Pekerjaan","Volume","Kategori","Total"],items.map(i=>
    `<tr><td>${esc(i.pekerjaan)}</td><td>${i.volume} ${esc(i.satuan)}</td>
     <td>${esc(i.kategori||"")}</td><td class="kanan">${rp(i.total)}</td></tr>`).join(""))+
   `<p>Subtotal ${rp(rab.subtotal)} · Overhead ${rp(rab.overhead)} · Profit ${rp(rab.profit)} · PPN ${rp(rab.ppn)}<br>
    <strong>Total RAB: ${rp(rab.total)}</strong></p>`;}

/* Kurva S sederhana: bobot item dari RAB, rencana linear per minggu */
function hitungKurvaS(proyekId,{durasiMinggu,mingguKe,realisasiPct}={}){
  const p=S.proyek.find(x=>x.id===proyekId)||proyek();
  const items=S.rab.filter(r=>r.proyekId===proyekId);
  const total=items.reduce((t,i)=>t+i.total,0);
  const bobot=items.map(i=>({pekerjaan:i.pekerjaan,total:i.total,
    bobotPct:total?Math.round(i.total/total*10000)/100:0}));
  const durasi=Math.max(1,Math.round(+durasiMinggu||p?.durasiMinggu||8));
  const minggu=Math.min(durasi,Math.max(0,Math.round(
    mingguKe!=null?+mingguKe:(p?.mingguKe||0))));
  const realisasi=Math.min(100,Math.max(0,
    realisasiPct!=null?+realisasiPct:(p?.realisasiPct||0)));
  const rencanaPerMinggu=Array.from({length:durasi},(_,i)=>
    Math.round((i+1)/durasi*10000)/100);
  const rencanaKumulatif=minggu?rencanaPerMinggu[minggu-1]:0;
  const deviasi=Math.round((realisasi-rencanaKumulatif)*100)/100;
  return {total,bobot,durasiMinggu:durasi,mingguKe:minggu,
    rencanaPerMinggu,rencanaKumulatif,realisasiPct:realisasi,deviasi,
    status:deviasi>0.5?"di depan jadwal":deviasi<-0.5?"terlambat":"sesuai jadwal"};}


/* ---------- CRUD bebas : semua entitas bisa tambah/ubah/
   hapus dari UI. Hapus proyek/pekerja = tandai terhapus, riwayat terkait
   tetap tersimpan. Hapus item lain hanya baris itu, bukan riwayatnya. ---------- */
function tambahPekerjaBaru({nama,bidang,tingkat,tarifHarian,tarifLembur,
    kombinasi,tanggalMulaiKerja,thrAktif,thrHariKerjaSebulan,thrManual,
    bpjsTerdaftar,bpjsNomor,bpjsIuran,bpjsPotongAktif}={}){
  nama=String(nama||"").trim();if(!nama)return null;
  bidang=BIDANG_LIST.includes(bidang)?bidang:"umum";
  tingkat=TINGKAT_LIST.includes(tingkat)?tingkat:"tukang";
  const daftarKomb=Array.isArray(kombinasi)&&kombinasi.length?kombinasi
    :[{bidang,tingkat,
       tarifHarian:+tarifHarian>0?+tarifHarian:null,
       tarifOverride:+tarifHarian>0,tarifLembur:+tarifLembur||0}];
  const org=normalisasiPekerja({id:uid(),nama,bidang,tingkat,keahlian:bidang,
    aktif:true,kombinasi:daftarKomb,tanggalMulaiKerja,thrAktif,
    thrHariKerjaSebulan,thrManual,bpjsTerdaftar,bpjsNomor,bpjsIuran,
    bpjsPotongAktif});
  S.pekerja.push(org);simpan();return org;}
/* CRUD kombinasi bidang+tingkat per pekerja. Kombinasi terakhir tidak
   boleh dihapus (orang harus punya minimal satu bidang). Duplikat
   bidang+tingkat yang sama ditolak. */
function tambahKombinasiPekerja(id,{bidang,tingkat,tarifHarian,tarifLembur}={}){
  const org=S.pekerja.find(x=>x.id===id&&!x.terhapus);if(!org)return null;
  normalisasiPekerja(org);
  bidang=BIDANG_LIST.includes(bidang)?bidang:"umum";
  tingkat=TINGKAT_LIST.includes(tingkat)?tingkat:"tukang";
  if(org.kombinasi.some(k=>k.bidang===bidang&&k.tingkat===tingkat))return null;
  const komb=normalisasiKombinasi({bidang,tingkat,
    tarifHarian:+tarifHarian>0?+tarifHarian:null,
    tarifOverride:+tarifHarian>0,tarifLembur:+tarifLembur||0});
  org.kombinasi.push(komb);normalisasiPekerja(org);simpan();return komb;}
function editKombinasiPekerja(id,kombinasiId,ubah={}){
  const org=S.pekerja.find(x=>x.id===id&&!x.terhapus);if(!org)return null;
  normalisasiPekerja(org);
  const komb=org.kombinasi.find(k=>k.id===kombinasiId);if(!komb)return null;
  const bidang=BIDANG_LIST.includes(ubah.bidang)?ubah.bidang:komb.bidang;
  const tingkat=TINGKAT_LIST.includes(ubah.tingkat)?ubah.tingkat:komb.tingkat;
  if(org.kombinasi.some(k=>k!==komb&&k.bidang===bidang&&k.tingkat===tingkat))
    return null;
  komb.bidang=bidang;komb.tingkat=tingkat;
  if(ubah.tarifHarian!=null){
    if(+ubah.tarifHarian>0){komb.tarifHarian=+ubah.tarifHarian;komb.tarifOverride=true;}
    else{komb.tarifOverride=false;
      komb.tarifHarian=tarifTemplateUntuk(bidang,tingkat);}}
  else if(!komb.tarifOverride)
    komb.tarifHarian=tarifTemplateUntuk(bidang,tingkat);
  if(ubah.tarifLembur!=null&&+ubah.tarifLembur>=0)
    komb.tarifLembur=+ubah.tarifLembur;
  normalisasiPekerja(org);simpan();return komb;}
function hapusKombinasiPekerja(id,kombinasiId){
  const org=S.pekerja.find(x=>x.id===id&&!x.terhapus);if(!org)return false;
  normalisasiPekerja(org);
  if(org.kombinasi.length<=1)return false;
  const n=org.kombinasi.length;
  org.kombinasi=org.kombinasi.filter(k=>k.id!==kombinasiId);
  if(org.kombinasi.length===n)return false;
  normalisasiPekerja(org);simpan();return true;}
function ubahTarifTemplate(bidang,tingkat,nilai){
  if(!BIDANG_LIST.includes(bidang)||!TINGKAT_LIST.includes(tingkat))return null;
  S.tarifTemplate=migrasiTarifTemplate(S.tarifTemplate);
  S.tarifTemplate[bidang+":"+tingkat]=Math.max(0,+nilai||0);
  if(tingkat==="tukang")S.tarifTemplate[bidang]=S.tarifTemplate[bidang+":tukang"];
  if(bidang==="umum"&&tingkat==="kenek")S.tarifTemplate.kenek=S.tarifTemplate["umum:kenek"];
  if(bidang==="umum"&&tingkat==="mandor")S.tarifTemplate.mandor=S.tarifTemplate["umum:mandor"];
  simpan();return S.tarifTemplate[bidang+":"+tingkat];}
function resetTarifTemplate(){S.tarifTemplate=buatTarifTemplateAwal();simpan();
  return S.tarifTemplate;}
function tambahProyekBaru(data={}){const nama=String(data.nama||"").trim();
  if(!nama)return null;
  const proyekBaru={id:uid(),nama,klien:data.klien||"",lokasi:data.lokasi||"",
   nilaiKontrak:+data.nilaiKontrak||0,status:data.status||"berjalan",hariBayar:5,
   polaKerja:"senin-jumat",modelLembur:"regulasi",uangMakanPerHari:0,
   uangTransportPerHari:0,tunjanganTerpisah:false,overheadPct:0.05,
   profitPct:0.10,ppnPct:0.11,gpsRadius:100,durasiMinggu:8,mingguKe:0,realisasiPct:0};
  S.proyek.push(proyekBaru);proyekAktif=proyekBaru.id;simpan();return proyekBaru;}
function editProyek(id,ubah={}){const pr=S.proyek.find(x=>x.id===id&&!x.terhapus);
  if(!pr)return null;
  ["nama","klien","lokasi","status"].forEach(k=>{
    if(ubah[k]!=null&&String(ubah[k]).trim())pr[k]=String(ubah[k]).trim();});
  if(ubah.nilaiKontrak!=null&&+ubah.nilaiKontrak>=0)pr.nilaiKontrak=+ubah.nilaiKontrak;
  simpan();return pr;}
function hapusProyek(id){const pr=S.proyek.find(x=>x.id===id&&!x.terhapus);
  if(!pr)return null;pr.terhapus=true;
  if(proyekAktif===id)proyekAktif=S.proyek.find(x=>!x.terhapus)?.id||null;
  simpan();return pr;}
const proyekTerdaftar=()=>S.proyek.filter(x=>!x.terhapus);
function tambahKasbonBaru({proyekId,pekerjaId,tanggal,jumlah,keterangan}={}){
  const j=+jumlah||0,org=S.pekerja.find(x=>x.id===pekerjaId);
  if(!org||org.terhapus||j<=0)return null;
  const k={id:uid(),proyekId:proyekId||proyekAktif,pekerjaId,
   tanggal:tanggal||hariIni(),jumlah:j,sisa:j,keterangan:keterangan||""};
  S.kasbon.push(k);simpan();return k;}
function editKasbon(id,ubah={}){const k=S.kasbon.find(x=>x.id===id);if(!k)return null;
  if(ubah.jumlah!=null&&+ubah.jumlah>0){const selisih=+ubah.jumlah-k.jumlah;
    k.jumlah=+ubah.jumlah;k.sisa=Math.max(0,k.sisa+selisih);}
  if(ubah.tanggal)k.tanggal=ubah.tanggal;
  if(ubah.keterangan!=null)k.keterangan=ubah.keterangan;
  if(ubah.pekerjaId&&S.pekerja.some(x=>x.id===ubah.pekerjaId&&!x.terhapus))
    k.pekerjaId=ubah.pekerjaId;
  simpan();return k;}
function hapusKasbon(id){const n=S.kasbon.length;
  S.kasbon=S.kasbon.filter(x=>x.id!==id);if(S.kasbon.length!==n)simpan();
  return S.kasbon.length!==n;}
function tambahMaterialBaru({nama,satuan,harga,stokMinimum}={}){
  nama=String(nama||"").trim();if(!nama)return null;
  const m={id:uid(),nama,satuan:String(satuan||"pcs").trim()||"pcs",
   harga:+harga||0,stokMinimum:+stokMinimum||0};
  S.material.push(m);simpan();return m;}
function editMaterial(id,ubah={}){const m=S.material.find(x=>x.id===id);if(!m)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())m.nama=String(ubah.nama).trim();
  if(ubah.satuan!=null&&String(ubah.satuan).trim())m.satuan=String(ubah.satuan).trim();
  if(ubah.harga!=null&&+ubah.harga>=0)m.harga=+ubah.harga;
  if(ubah.stokMinimum!=null&&+ubah.stokMinimum>=0)m.stokMinimum=+ubah.stokMinimum;
  simpan();return m;}
function hapusMaterial(id){const m=S.material.find(x=>x.id===id);if(!m)return false;
  m.terhapus=true;simpan();return true;} // gerakan stok lama tetap terbaca
function stokSekarang(proyekId,materialId){return S.stok
  .filter(x=>x.proyekId===proyekId&&x.materialId===materialId&&!x.batal)
  .reduce((t,x)=>t+(x.jenis==="masuk"?x.jumlah
    :x.jenis==="opname"?(+x.selisih||0):-x.jumlah),0);}
function tambahGerakanStok({proyekId,materialId,jenis,jumlah,tanggal,
    pemasok,suratJalan,hargaSatuan,stokFisik}={}){
  if(!S.material.some(m=>m.id===materialId))return null;
  const pid=proyekId||proyekAktif;
  jenis=["keluar","opname"].includes(jenis)?jenis:"masuk";
  const x={id:uid(),proyekId:pid,materialId,tanggal:tanggal||hariIni(),jenis,
   pemasok:String(pemasok||"").trim(),suratJalan:String(suratJalan||"").trim(),
   hargaSatuan:+hargaSatuan>0?+hargaSatuan:0,batal:false};
  if(jenis==="opname"){
    // opname: isi stok fisik hasil hitung gudang, selisihnya yang tercatat
    const fisik=stokFisik!=null?+stokFisik:+jumlah;
    if(!(fisik>=0))return null;
    x.jumlah=fisik;x.stokFisik=fisik;
    x.selisih=+(fisik-stokSekarang(pid,materialId)).toFixed(2);
  }else{
    const j=+jumlah||0;if(j<=0)return null;
    if(jenis==="keluar"&&j>stokSekarang(pid,materialId))return null;
    x.jumlah=j;}
  S.stok.push(x);simpan();return x;}
function editGerakanStok(id,ubah={}){const x=S.stok.find(v=>v.id===id);
  if(!x||x.batal)return null;
  const lama={...x};
  if(["masuk","keluar","opname"].includes(ubah.jenis))x.jenis=ubah.jenis;
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.pemasok!=null)x.pemasok=String(ubah.pemasok).trim();
  if(ubah.suratJalan!=null)x.suratJalan=String(ubah.suratJalan).trim();
  if(ubah.hargaSatuan!=null&&+ubah.hargaSatuan>=0)x.hargaSatuan=+ubah.hargaSatuan;
  if(x.jenis==="opname"){
    const fisik=ubah.stokFisik!=null?+ubah.stokFisik
      :(ubah.jumlah!=null?+ubah.jumlah:x.stokFisik??x.jumlah);
    if(!(fisik>=0)){Object.assign(x,lama);return null;}
    // selisih dihitung dari stok tanpa gerakan ini sendiri
    const tanpa=S.stok.filter(v=>v.id!==id&&v.proyekId===x.proyekId
        &&v.materialId===x.materialId&&!v.batal)
      .reduce((t,v)=>t+(v.jenis==="masuk"?v.jumlah
        :v.jenis==="opname"?(+v.selisih||0):-v.jumlah),0);
    x.jumlah=fisik;x.stokFisik=fisik;x.selisih=+(fisik-tanpa).toFixed(2);
  }else{
    if(ubah.jumlah!=null&&+ubah.jumlah>0)x.jumlah=+ubah.jumlah;
    delete x.stokFisik;delete x.selisih;}
  if(stokSekarang(x.proyekId,x.materialId)<0){Object.assign(x,lama);return null;}
  simpan();return x;}
function hapusGerakanStok(id){const x=S.stok.find(v=>v.id===id);if(!x)return false;
  S.stok=S.stok.filter(v=>v.id!==id);
  if(stokSekarang(x.proyekId,x.materialId)<0){S.stok.push(x);return false;}
  simpan();return true;}
function tambahItemRAB({proyekId,pekerjaan,kategori,satuan,volume,total,material,upah}={}){
  pekerjaan=String(pekerjaan||"").trim();if(!pekerjaan)return null;
  const item={id:uid(),proyekId:proyekId||proyekAktif,pekerjaan,
   kategori:kategori||"lainnya",satuan:satuan||"ls",volume:+volume||1,
   total:+total||0,material:+material||0,upah:+upah||0,sumber:"input manual",bahan:[]};
  S.rab.push(item);simpan();return item;}
function editItemRAB(id,ubah={}){const i=S.rab.find(x=>x.id===id);if(!i)return null;
  if(ubah.pekerjaan!=null&&String(ubah.pekerjaan).trim())i.pekerjaan=String(ubah.pekerjaan).trim();
  ["kategori","satuan"].forEach(k=>{if(ubah[k]!=null&&String(ubah[k]).trim())i[k]=String(ubah[k]).trim();});
  ["volume","total","material","upah"].forEach(k=>{
    if(ubah[k]!=null&&+ubah[k]>=0)i[k]=+ubah[k];});
  simpan();return i;}
function hapusItemRAB(id){const n=S.rab.length;S.rab=S.rab.filter(x=>x.id!==id);
  // RAP terkait tidak ikut hilang, hanya lepas tautan itemnya
  S.rap.forEach(r=>{if(r.rabId===id)r.rabId=null;});
  if(S.rab.length!==n)simpan();return S.rab.length!==n;}
function tambahItemRAP({proyekId,rabId,material,upah,alat,transport,operasional}={}){
  const item=S.rab.find(x=>x.id===rabId);
  const r={id:uid(),proyekId:proyekId||proyekAktif,rabId:rabId||null,
   pekerjaan:item?.pekerjaan||"Biaya riil",material:+material||0,upah:+upah||0,
   alat:+alat||0,transport:+transport||0,operasional:+operasional||0};
  S.rap.push(r);simpan();return r;}
function editItemRAP(id,ubah={}){const r=S.rap.find(x=>x.id===id);if(!r)return null;
  ["material","upah","alat","transport","operasional"].forEach(k=>{
    if(ubah[k]!=null&&+ubah[k]>=0)r[k]=+ubah[k];});
  if(ubah.rabId!==undefined){r.rabId=ubah.rabId||null;
    const item=S.rab.find(x=>x.id===r.rabId);if(item)r.pekerjaan=item.pekerjaan;}
  simpan();return r;}
function hapusItemRAP(id){const n=S.rap.length;S.rap=S.rap.filter(x=>x.id!==id);
  if(S.rap.length!==n)simpan();return S.rap.length!==n;}
function tambahTerminBaru({proyekId,nama,persen,jumlah,status,tanggalJatuhTempo}={}){
  nama=String(nama||"").trim();if(!nama)return null;
  const t={id:uid(),proyekId:proyekId||proyekAktif,nama,persen:+persen||0,
   jumlah:+jumlah||0,status:status==="lunas"?"lunas":"belum",
   tanggalJatuhTempo:tanggalJatuhTempo||""};
  S.termin.push(t);simpan();return t;}
function editTermin(id,ubah={}){const t=S.termin.find(x=>x.id===id);if(!t)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())t.nama=String(ubah.nama).trim();
  if(ubah.persen!=null&&+ubah.persen>=0)t.persen=+ubah.persen;
  if(ubah.jumlah!=null&&+ubah.jumlah>=0)t.jumlah=+ubah.jumlah;
  if(ubah.status==="lunas"||ubah.status==="belum")t.status=ubah.status;
  if(ubah.tanggalJatuhTempo!=null)t.tanggalJatuhTempo=ubah.tanggalJatuhTempo;
  simpan();return t;}
function hapusTermin(id){const n=S.termin.length;
  S.termin=S.termin.filter(x=>x.id!==id);if(S.termin.length!==n)simpan();
  return S.termin.length!==n;}
function tambahKasBaru({proyekId,tanggal,jenis,jumlah,keterangan,kategori}={}){
  const j=+jumlah||0;if(j<=0)return null;
  const k={id:uid(),proyekId:proyekId||proyekAktif,tanggal:tanggal||hariIni(),
   jenis:jenis==="keluar"?"keluar":"masuk",jumlah:j,
   keterangan:keterangan||"",kategori:kategori||"umum"};
  S.kas.push(k);simpan();return k;}
function editKas(id,ubah={}){const k=S.kas.find(x=>x.id===id);if(!k)return null;
  if(ubah.jenis==="masuk"||ubah.jenis==="keluar")k.jenis=ubah.jenis;
  if(ubah.jumlah!=null&&+ubah.jumlah>0)k.jumlah=+ubah.jumlah;
  if(ubah.tanggal)k.tanggal=ubah.tanggal;
  if(ubah.keterangan!=null)k.keterangan=ubah.keterangan;
  if(ubah.kategori)k.kategori=ubah.kategori;
  simpan();return k;}
function hapusKas(id){const n=S.kas.length;S.kas=S.kas.filter(x=>x.id!==id);
  if(S.kas.length!==n)simpan();return S.kas.length!==n;}
function editSetoranBorong(id,ubah={}){const x=S.setoranBorong.find(v=>v.id===id);
  if(!x)return null;
  if(ubah.jumlah!=null&&+ubah.jumlah>0){x.jumlah=+ubah.jumlah;
    x.total=Math.round(x.jumlah*x.hargaSnapshot);}
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.terbayar!=null)x.terbayar=!!ubah.terbayar;
  simpan();return x;}
function hapusSetoranBorong(id){const n=S.setoranBorong.length;
  S.setoranBorong=S.setoranBorong.filter(x=>x.id!==id);
  if(S.setoranBorong.length!==n)simpan();return S.setoranBorong.length!==n;}
function tambahHargaJasaBaru({nama,satuan,harga}={}){
  nama=String(nama||"").trim();if(!nama)return null;
  const j={id:uid(),nama,satuan:satuan||"m²",harga:+harga||0};
  S.hargaJasa.push(j);simpan();return j;}
function editHargaJasa(id,ubah={}){const j=S.hargaJasa.find(x=>x.id===id);if(!j)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())j.nama=String(ubah.nama).trim();
  if(ubah.satuan!=null&&String(ubah.satuan).trim())j.satuan=String(ubah.satuan).trim();
  if(ubah.harga!=null&&+ubah.harga>=0)j.harga=+ubah.harga;
  simpan();return j;}
function hapusHargaJasaBaru(id){const n=S.hargaJasa.length;
  S.hargaJasa=S.hargaJasa.filter(x=>x.id!==id);
  if(S.hargaJasa.length!==n)simpan();return S.hargaJasa.length!==n;}
function tambahRuangan(data={}){const r={id:uid(),proyekId:data.proyekId||proyekAktif,
   nama:String(data.nama||"Ruangan").trim()||"Ruangan",
   panjang:+data.panjang||0,lebar:+data.lebar||0,tinggi:+data.tinggi||3,
   pintu:+data.pintu||0,jendela:+data.jendela||0,
   lebarPintu:+data.lebarPintu||0.9,tinggiPintu:+data.tinggiPintu||2.1,
   lebarJendela:+data.lebarJendela||1.2,tinggiJendela:+data.tinggiJendela||1.2,
   jenisDinding:JENIS_DINDING[data.jenisDinding]?data.jenisDinding:"hebel_10",
   ukuranKeramik:KERAMIK_DUS[data.ukuranKeramik]?data.ukuranKeramik:"60x60",hargaDus:+data.hargaDus||0,
   plafon:data.plafon||"gypsum",lampu:+data.lampu||0,
   stopkontak:+data.stopkontak||0,catDinding:data.catDinding!==false,
   catPlafon:data.catPlafon!==false,sumberDimensi:data.sumberDimensi||"manual",
   terkonfirmasi:data.terkonfirmasi!==false};
  if(r.panjang<=0||r.lebar<=0)return null;
  S.ruangan.push(r);simpan();return r;}
function ubahRuangan(id,ubah={}){const r=S.ruangan.find(x=>x.id===id);if(!r)return null;
  Object.keys(ubah).forEach(k=>{if(k!=="id")r[k]=ubah[k];});
  simpan();return r;}
function hapusRuanganBaru(id){const n=S.ruangan.length;
  S.ruangan=S.ruangan.filter(x=>x.id!==id);
  if(S.ruangan.length!==n)simpan();return S.ruangan.length!==n;}


/* ---------- sisa client: denah bantu ukur, nota foto, sinkron antar HP
   (12 Des 2026). Semua jujur: bantu ukur/saran, bukan otomatis penuh;
   angka wajib dikonfirmasi user sebelum masuk hitungan. ---------- */

/* 1) Denah bantu baca gambar: kalibrasi skala 2 titik di foto denah,
   lalu tap sudut ruangan -> panjang/lebar terhitung dari skala itu.
   Titik disimpan sebagai pecahan 0..1 dari lebar/tinggi gambar supaya
   tetap benar di layar HP ukuran apa pun. */
function jarakTitikGambar(a,b){
  if(!a||!b)return 0;
  const dx=(+b.x||0)-(+a.x||0),dy=(+b.y||0)-(+a.y||0);
  return Math.sqrt(dx*dx+dy*dy);}
function kalibrasiSkalaDenah(titikA,titikB,jarakAsliMeter){
  const jarakGambar=jarakTitikGambar(titikA,titikB);
  const asli=+jarakAsliMeter||0;
  if(jarakGambar<=0||asli<=0)return null;
  return {titikA:{x:+titikA.x,y:+titikA.y},titikB:{x:+titikB.x,y:+titikB.y},
    jarakGambar:+jarakGambar.toFixed(6),jarakAsliMeter:asli,
    meterPerSatuanGambar:+(asli/jarakGambar).toFixed(6)};}
function ukurRuanganDariGambar(kalibrasi,sudut){
  // sudut: 4 titik tap berurutan keliling ruangan (kiri-atas, kanan-atas,
  // kanan-bawah, kiri-bawah). Panjang = rata-rata sisi atas+bawah,
  // lebar = rata-rata sisi kiri+kanan, dikali skala kalibrasi.
  if(!kalibrasi||!(+kalibrasi.meterPerSatuanGambar>0))return null;
  if(!Array.isArray(sudut)||sudut.length!==4)return null;
  const skala=+kalibrasi.meterPerSatuanGambar;
  const sisi=[0,1,2,3].map(i=>jarakTitikGambar(sudut[i],sudut[(i+1)%4])*skala);
  if(sisi.some(s=>!(s>0)))return null;
  const panjang=+((sisi[0]+sisi[2])/2).toFixed(2);
  const lebar=+((sisi[1]+sisi[3])/2).toFixed(2);
  return {panjang,lebar,luas:+(panjang*lebar).toFixed(2),
    sisi:sisi.map(s=>+s.toFixed(2)),
    sumberDimensi:"foto-denah",terkonfirmasi:false,
    peringatan:"Hasil bantu ukur dari foto denah — cek pakai meteran "
      +"dan konfirmasi dulu sebelum masuk hitungan."};}
function simpanKalibrasiDenah(fotoId,kalibrasi){
  if(!fotoId||!kalibrasi)return null;
  S.kalibrasiDenah=S.kalibrasiDenah||{};
  S.kalibrasiDenah[fotoId]={...kalibrasi,tanggal:hariIni()};
  simpan();return S.kalibrasiDenah[fotoId];}
function ruanganDariUkurGambar(hasil,{nama,tinggi,terkonfirmasi}={}){
  // pintu masuk hitungan: tanpa konfirmasi user, ruangan DITAHAN
  // (terkonfirmasi:false -> gabunganDenah menahan RAB/belanja).
  if(!hasil)return null;
  return tambahRuangan({nama:String(nama||"").trim()||"Ruangan dari foto denah",
    panjang:hasil.panjang,lebar:hasil.lebar,tinggi:+tinggi||3,
    sumberDimensi:"foto-denah",terkonfirmasi:terkonfirmasi===true});}

/* 2) Nota foto jadi catatan: foto terlampir + form cepat. OCR browser
   (TextDetector, bila HP mendukung) hanya SARAN angka yang wajib
   dikonfirmasi; bila tidak ada, tidak pura-pura bisa baca. */
function saranDariTeksNota(teks){
  // ambil angka terbesar berformat rupiah sebagai saran total,
  // tanggal pola dd/mm/yyyy atau dd-mm-yyyy sebagai saran tanggal.
  const bersih=String(teks||"");
  const angka=[...bersih.matchAll(/(?:rp\.?\s*)?(\d{1,3}(?:[.,]\d{3})+|\d{4,})/gi)]
    .map(m=>+m[1].replace(/[.,]/g,"")).filter(n=>n>=1000);
  const totalSaran=angka.length?Math.max(...angka):0;
  const tgl=bersih.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  const tanggalSaran=tgl
    ?`${tgl[3]}-${String(+tgl[2]).padStart(2,"0")}-${String(+tgl[1]).padStart(2,"0")}`:"";
  return {totalSaran,tanggalSaran,
    catatan:"Saran dari bacaan foto — wajib cek dan betulkan sendiri "
      +"sebelum disimpan."};}
async function ocrNotaSaran(file){
  // TextDetector = OCR bawaan browser (Chrome Android tertentu).
  // Tidak tersedia -> jujur bilang tidak bisa, form manual tetap jalan.
  if(typeof window==="undefined"||!("TextDetector" in window)
      ||typeof createImageBitmap!=="function")
    return {tersedia:false,totalSaran:0,tanggalSaran:"",
      catatan:"HP/browser ini tidak punya pembaca teks foto (OCR). "
        +"Isi form nota manual dari foto — tidak ada bacaan otomatis."};
  try{
    const bitmap=await createImageBitmap(file);
    const hasil=await new window.TextDetector().detect(bitmap);
    const teks=(hasil||[]).map(h=>h.rawValue||"").join("\n");
    return {tersedia:true,teks,...saranDariTeksNota(teks)};
  }catch(e){
    return {tersedia:false,totalSaran:0,tanggalSaran:"",
      catatan:"Pembaca teks foto gagal jalan ("+e.message
        +"). Isi form nota manual."};}}
function tambahNota(data={}){
  const total=+data.total||0;
  if(total<=0)return null;
  const nota={id:uid(),proyekId:data.proyekId||proyekAktif,
    toko:String(data.toko||"").trim(),tanggal:data.tanggal||hariIni(),
    total,item:String(data.item||"").trim(),
    fotoDataUrl:data.fotoDataUrl||"",fotoNama:data.fotoNama||"",
    dariOCR:data.dariOCR===true,terkonfirmasi:data.terkonfirmasi===true,
    kasId:null,stokId:null,materialId:null};
  // nota yang belum dikonfirmasi user TIDAK masuk kas/stok
  if(nota.terkonfirmasi){
    const kas=tambahKasBaru({proyekId:nota.proyekId,tanggal:nota.tanggal,
      jenis:"keluar",jumlah:total,kategori:"material",
      keterangan:"Nota "+(nota.toko||"toko")+(nota.item?": "+nota.item:"")});
    nota.kasId=kas?.id||null;
    const namaBahan=String(data.namaMaterial||"").trim();
    const jumlahBahan=+data.jumlahMaterial||0;
    if(namaBahan&&jumlahBahan>0){
      let bahan=S.material.find(m=>!m.terhapus
        &&m.nama.toLowerCase()===namaBahan.toLowerCase());
      if(!bahan)bahan=tambahMaterialBaru({nama:namaBahan,
        satuan:data.satuanMaterial||"pcs",
        harga:Math.round(total/jumlahBahan)});
      const gerakan=tambahGerakanStok({proyekId:nota.proyekId,
        materialId:bahan.id,jenis:"masuk",jumlah:jumlahBahan,
        tanggal:nota.tanggal,pemasok:nota.toko,
        suratJalan:data.suratJalan||"nota "+nota.tanggal,
        hargaSatuan:Math.round(total/jumlahBahan)});
      nota.materialId=bahan.id;nota.stokId=gerakan?.id||null;}}
  S.nota=S.nota||[];S.nota.push(nota);simpan();return nota;}
function editNota(id,ubah={}){
  const n=(S.nota||[]).find(x=>x.id===id);if(!n)return null;
  if(ubah.toko!=null)n.toko=String(ubah.toko).trim();
  if(ubah.tanggal)n.tanggal=ubah.tanggal;
  if(ubah.item!=null)n.item=String(ubah.item).trim();
  if(ubah.total!=null&&+ubah.total>0){
    n.total=+ubah.total;
    if(n.kasId)editKas(n.kasId,{jumlah:n.total});}
  simpan();return n;}
function hapusNota(id){
  const n=(S.nota||[]).find(x=>x.id===id);if(!n)return false;
  // kas/stok hasil nota ikut dibersihkan supaya tidak dobel/nyangkut
  if(n.kasId)hapusKas(n.kasId);
  if(n.stokId)hapusGerakanStok(n.stokId);
  S.nota=S.nota.filter(x=>x.id!==id);simpan();return true;}

/* 3) Sinkron antar HP versi gratis: berkas JSON + teks salin-tempel
   (QR hanya untuk data kecil; data besar jujur diarahkan ke berkas).
   Gabung per id unik: yang sudah ada dilewati (anti dobel), pratinjau
   dulu sebelum gabung beneran. */
const KOLEKSI_SINKRON=["proyek","pekerja","absen","kasbon","periode","rab",
  "rap","material","stok","progres","kas","termin","vendor","dokumen",
  "jadwal","borongan","ruangan","foto","punchList","intakeLahan",
  "galianTimbunan","tarifBorong","setoranBorong","requestMaterial","nota",
  "hargaJasa","bidangCustom","kontrak","hargaToko","jadwalKerja",
  "catatanHarian","alat","templatePenawaran","invoiceTermin",
  "gantunganUpah","ceklistSerahTerima","catatanK3"];
function paketSinkron(state=S){
  const data={};
  KOLEKSI_SINKRON.forEach(k=>{data[k]=Array.isArray(state[k])?state[k]:[];});
  return {aplikasi:"BangunKu",jenis:"paket-sinkron",versi:1,
    dibuatPada:new Date().toISOString(),data};}
function teksPaketSinkron(state=S){
  const json=JSON.stringify(paketSinkron(state));
  // base64 aman unicode, bisa ditempel ke WA/catatan/QR data kecil
  const b64=btoa(unescape(encodeURIComponent(json)));
  return "BANGUNKU-SINKRON-1:"+b64;}
function bacaPaketSinkron(teksAtauObjek){
  try{
    let paket=teksAtauObjek;
    if(typeof paket==="string"){
      const bersih=paket.trim();
      if(bersih.startsWith("BANGUNKU-SINKRON-1:"))
        paket=JSON.parse(decodeURIComponent(escape(
          atob(bersih.slice("BANGUNKU-SINKRON-1:".length)))));
      else paket=JSON.parse(bersih);}
    if(!paket||typeof paket!=="object")return null;
    if(paket.jenis==="paket-sinkron"&&paket.data)return paket;
    if(paket.proyek) // backup JSON lama: bungkus jadi paket
      return {aplikasi:"BangunKu",jenis:"paket-sinkron",versi:1,
        data:Object.fromEntries(KOLEKSI_SINKRON.map(k=>[k,
          Array.isArray(paket[k])?paket[k]:[]]))};
    return null;
  }catch(e){return null;}}
function pratinjauGabungSinkron(paket,state=S){
  const p=bacaPaketSinkron(paket);if(!p)return null;
  const rincian={};let baru=0,lewat=0;
  KOLEKSI_SINKRON.forEach(k=>{
    const ada=new Set((state[k]||[]).map(x=>x&&x.id).filter(Boolean));
    const masuk=(p.data[k]||[]).filter(x=>x&&x.id);
    const nBaru=masuk.filter(x=>!ada.has(x.id)).length;
    rincian[k]={masuk:masuk.length,baru:nBaru,lewat:masuk.length-nBaru};
    baru+=nBaru;lewat+=masuk.length-nBaru;});
  return {rincian,totalBaru:baru,totalLewat:lewat,
    dibuatPada:p.dibuatPada||""};}
function gabungSinkron(paket,state=S){
  const p=bacaPaketSinkron(paket);if(!p)return null;
  const pratinjau=pratinjauGabungSinkron(p,state);
  KOLEKSI_SINKRON.forEach(k=>{
    state[k]=Array.isArray(state[k])?state[k]:[];
    const ada=new Set(state[k].map(x=>x&&x.id).filter(Boolean));
    (p.data[k]||[]).forEach(x=>{
      if(x&&x.id&&!ada.has(x.id)){state[k].push(x);ada.add(x.id);}});});
  migrasiLapanganV4(state);
  if(state===S)simpan();
  return pratinjau;}
function ukuranTeksSinkron(state=S){
  const teks=teksPaketSinkron(state);
  return {panjang:teks.length,
    muatQR:teks.length<=2000,
    saran:teks.length<=2000
      ?"Data kecil: teks ini muat dibuat QR / ditempel."
      :"Data besar ("+teks.length.toLocaleString("id-ID")
        +" huruf): QR tidak muat, pakai berkas JSON / tempel teksnya."};}

/* ---------- batch3 video baru: intake lahan, gudang surat jalan,
   laporan foto progress, galian-timbunan (linkvara/octopus/papi_fatihh
   12 Des 2026) ---------- */
/* intake lahan: luas tanah 4 sisi dari 2 segitiga Heron, diagonal membagi
   lahan jadi segitiga (AB,BC,diagonal) + (CD,DA,diagonal) */
function luasSegitigaHeron(a,b,c){
  a=+a||0;b=+b||0;c=+c||0;
  if(a<=0||b<=0||c<=0)return null;
  if(a+b<=c||a+c<=b||b+c<=a)return null; // segitiga mustahil / gepeng
  const s=(a+b+c)/2;
  return Math.sqrt(s*(s-a)*(s-b)*(s-c));}
function hitungIntakeLahan(data={}){
  const ab=+data.sisiAB||0,bc=+data.sisiBC||0,cd=+data.sisiCD||0,
    da=+data.sisiDA||0,diagonal=+data.diagonal||0;
  const seg1=luasSegitigaHeron(ab,bc,diagonal);
  const seg2=luasSegitigaHeron(cd,da,diagonal);
  const peringatan=[];
  if(seg1==null)peringatan.push("Segitiga 1 (sisi A-B, B-C, diagonal) tidak masuk akal — cek lagi ukuran meterannya.");
  if(seg2==null)peringatan.push("Segitiga 2 (sisi C-D, D-A, diagonal) tidak masuk akal — cek lagi ukuran meterannya.");
  const programRuang=(data.programRuang||[]).map(r=>({
    id:r.id||uid(),nama:String(r.nama||"").trim(),luas:+r.luas||0}))
    .filter(r=>r.nama&&r.luas>0);
  const totalProgram=+programRuang.reduce((t,r)=>t+r.luas,0).toFixed(2);
  const hargaPerM2=+data.hargaPerM2||0,luasBangunan=+data.luasBangunan||0;
  const toleransiPct=Math.max(0,+data.toleransiPct||0);
  const estimasiDasar=Math.round(hargaPerM2*luasBangunan);
  const estimasiAtas=Math.round(estimasiDasar*(1+toleransiPct/100));
  return {sisiAB:ab,sisiBC:bc,sisiCD:cd,sisiDA:da,diagonal,
    segitiga1:seg1==null?null:+seg1.toFixed(2),
    segitiga2:seg2==null?null:+seg2.toFixed(2),
    luasLahan:(seg1==null||seg2==null)?null:+(seg1+seg2).toFixed(2),
    valid:seg1!=null&&seg2!=null,peringatan,programRuang,totalProgram,
    hargaPerM2,luasBangunan,toleransiPct,estimasiDasar,estimasiAtas};}
function tambahIntakeLahan(data={}){
  const item={id:uid(),proyekId:data.proyekId||proyekAktif,
    nama:String(data.nama||"").trim()||"Lahan tanpa nama",
    sisiAB:+data.sisiAB||0,sisiBC:+data.sisiBC||0,sisiCD:+data.sisiCD||0,
    sisiDA:+data.sisiDA||0,diagonal:+data.diagonal||0,
    catatanBatas:String(data.catatanBatas||""),
    catatanBanjir:String(data.catatanBanjir||""),
    catatanAkses:String(data.catatanAkses||""),
    programRuang:(data.programRuang||[]).map(r=>({id:r.id||uid(),
      nama:String(r.nama||"").trim(),luas:+r.luas||0})).filter(r=>r.nama&&r.luas>0),
    hargaPerM2:+data.hargaPerM2||0,luasBangunan:+data.luasBangunan||0,
    toleransiPct:Math.max(0,+data.toleransiPct||0),
    tanggal:data.tanggal||hariIni()};
  S.intakeLahan.push(item);simpan();return item;}
function editIntakeLahan(id,ubah={}){
  const item=S.intakeLahan.find(x=>x.id===id);if(!item)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())item.nama=String(ubah.nama).trim();
  ["sisiAB","sisiBC","sisiCD","sisiDA","diagonal","hargaPerM2","luasBangunan"]
    .forEach(k=>{if(ubah[k]!=null&&+ubah[k]>=0)item[k]=+ubah[k];});
  if(ubah.toleransiPct!=null&&+ubah.toleransiPct>=0)item.toleransiPct=+ubah.toleransiPct;
  ["catatanBatas","catatanBanjir","catatanAkses"].forEach(k=>{
    if(ubah[k]!=null)item[k]=String(ubah[k]);});
  if(Array.isArray(ubah.programRuang))item.programRuang=ubah.programRuang
    .map(r=>({id:r.id||uid(),nama:String(r.nama||"").trim(),luas:+r.luas||0}))
    .filter(r=>r.nama&&r.luas>0);
  simpan();return item;}
function hapusIntakeLahan(id){const n=S.intakeLahan.length;
  S.intakeLahan=S.intakeLahan.filter(x=>x.id!==id);
  if(S.intakeLahan.length!==n)simpan();return S.intakeLahan.length!==n;}
function tambahProgramRuang(intakeId,{nama,luas}={}){
  const item=S.intakeLahan.find(x=>x.id===intakeId);
  nama=String(nama||"").trim();
  if(!item||!nama||!(+luas>0))return null;
  const ruang={id:uid(),nama,luas:+luas};
  item.programRuang=item.programRuang||[];item.programRuang.push(ruang);
  simpan();return ruang;}
function editProgramRuang(intakeId,ruangId,ubah={}){
  const item=S.intakeLahan.find(x=>x.id===intakeId);
  const ruang=item?.programRuang?.find(r=>r.id===ruangId);
  if(!ruang)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())ruang.nama=String(ubah.nama).trim();
  if(ubah.luas!=null&&+ubah.luas>0)ruang.luas=+ubah.luas;
  simpan();return ruang;}
function hapusProgramRuang(intakeId,ruangId){
  const item=S.intakeLahan.find(x=>x.id===intakeId);if(!item)return false;
  const n=(item.programRuang||[]).length;
  item.programRuang=(item.programRuang||[]).filter(r=>r.id!==ruangId);
  if(item.programRuang.length!==n)simpan();
  return item.programRuang.length!==n;}

/* gudang naik kelas: pemasok + surat jalan + riwayat harga + opname +
   batal transaksi (riwayat tetap tampil berlabel batal) */
function riwayatHargaMaterial(materialId,proyekId){
  return S.stok.filter(x=>x.materialId===materialId&&x.jenis==="masuk"
      &&!x.batal&&+x.hargaSatuan>0
      &&(!proyekId||x.proyekId===proyekId))
    .slice().sort((a,b)=>String(a.tanggal||"").localeCompare(String(b.tanggal||"")))
    .map(x=>({tanggal:x.tanggal,pemasok:x.pemasok||"",
      suratJalan:x.suratJalan||"",hargaSatuan:+x.hargaSatuan,jumlah:x.jumlah}));}
function batalkanGerakanStok(id){
  const x=S.stok.find(v=>v.id===id);
  if(!x||x.batal)return null;
  x.batal=true;
  if(stokSekarang(x.proyekId,x.materialId)<0){x.batal=false;return null;}
  x.batalTanggal=hariIni();simpan();return x;}

/* ---------- request material: minta -> disetujui/ditolak -> PO ->
   barang datang masuk stok (alur sederhana tombol besar) ---------- */
const LABEL_STATUS_REQUEST={menunggu:"⏳ Menunggu persetujuan",
 disetujui:"✅ Disetujui, belum dipesan",ditolak:"⛔ Ditolak",
 dipesan:"🧾 Sudah dipesan (PO), menunggu barang datang",
 diterima_sebagian:"📦 Barang datang sebagian, sisa menyusul",
 diterima:"📦 Barang sudah masuk stok",batal:"↩️ Dibatalkan"};
function catatRiwayatRequest(r,status,catatan){
  r.riwayat=r.riwayat||[];
  r.riwayat.push({status,tanggal:hariIni(),catatan:catatan||""});}
function tambahRequestMaterial(data={}){
  const material=data.materialId
    ?S.material.find(m=>m.id===data.materialId&&!m.terhapus):null;
  const namaMaterial=String(material?.nama||data.namaMaterial||"").trim();
  const jumlah=+data.jumlah||0;
  if(!namaMaterial||jumlah<=0)return null;
  const r={id:uid(),proyekId:data.proyekId||proyekAktif,
    materialId:material?.id||null,namaMaterial,
    satuan:String(material?.satuan||data.satuan||"pcs").trim()||"pcs",
    jumlah,keperluan:String(data.keperluan||"").trim(),
    peminta:String(data.peminta||"").trim(),
    tanggal:data.tanggal||hariIni(),status:"menunggu",
    hargaPerkiraan:+data.hargaPerkiraan>0?+data.hargaPerkiraan
      :(material?.harga||0),
    pemasok:"",nomorPO:"",jumlahDiterima:0,riwayat:[]};
  catatRiwayatRequest(r,"menunggu",
    r.peminta?`Diminta oleh ${r.peminta}`:"Request dibuat");
  S.requestMaterial.push(r);simpan();return r;}
function editRequestMaterial(id,ubah={}){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||r.status!=="menunggu")return null; // sudah diproses: buat request baru
  if(ubah.namaMaterial!=null&&String(ubah.namaMaterial).trim()
      &&!r.materialId)r.namaMaterial=String(ubah.namaMaterial).trim();
  if(ubah.satuan!=null&&String(ubah.satuan).trim()&&!r.materialId)
    r.satuan=String(ubah.satuan).trim();
  if(ubah.jumlah!=null&&+ubah.jumlah>0)r.jumlah=+ubah.jumlah;
  if(ubah.keperluan!=null)r.keperluan=String(ubah.keperluan).trim();
  if(ubah.peminta!=null)r.peminta=String(ubah.peminta).trim();
  if(ubah.hargaPerkiraan!=null&&+ubah.hargaPerkiraan>=0)
    r.hargaPerkiraan=+ubah.hargaPerkiraan;
  simpan();return r;}
function hapusRequestMaterial(id){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||["diterima","diterima_sebagian"].includes(r.status))return false;
  // barang sudah masuk stok tidak boleh dihapus diam-diam
  S.requestMaterial=S.requestMaterial.filter(x=>x.id!==id);
  simpan();return true;}
function setujuiRequestMaterial(id,data={}){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||r.status!=="menunggu")return null;
  if(+data.hargaPerkiraan>0)r.hargaPerkiraan=+data.hargaPerkiraan;
  if(data.pemasok!=null&&String(data.pemasok).trim())
    r.pemasok=String(data.pemasok).trim();
  r.status="disetujui";
  catatRiwayatRequest(r,"disetujui",data.catatan||"Disetujui mandor/kontraktor");
  simpan();return r;}
function tolakRequestMaterial(id,alasan=""){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||r.status!=="menunggu")return null;
  r.status="ditolak";r.alasanTolak=String(alasan||"").trim();
  catatRiwayatRequest(r,"ditolak",r.alasanTolak||"Ditolak");
  simpan();return r;}
function buatPORequestMaterial(id,data={}){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||r.status!=="disetujui")return null;
  if(data.pemasok!=null&&String(data.pemasok).trim())
    r.pemasok=String(data.pemasok).trim();
  if(+data.hargaSatuan>0)r.hargaPerkiraan=+data.hargaSatuan;
  r.nomorPO=String(data.nomorPO||"").trim()
    ||"PO-"+hariIni().replace(/-/g,"")+"-"+r.id.slice(0,4).toUpperCase();
  r.totalPO=Math.round(r.jumlah*(r.hargaPerkiraan||0));
  r.status="dipesan";
  catatRiwayatRequest(r,"dipesan",
    `PO ${r.nomorPO}${r.pemasok?` ke ${r.pemasok}`:""}`);
  simpan();return r;}
function terimaRequestMaterial(id,data={}){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||!["dipesan","diterima_sebagian"].includes(r.status))return null;
  const sisa=r.jumlah-(r.jumlahDiterima||0);
  const datang=data.jumlahDiterima!=null?+data.jumlahDiterima:sisa;
  if(!(datang>0)||datang>sisa)return null;
  // material belum terdaftar: daftarkan dulu, baru stoknya masuk
  let material=r.materialId?S.material.find(m=>m.id===r.materialId):null;
  if(!material){
    material=tambahMaterialBaru({nama:r.namaMaterial,satuan:r.satuan,
      harga:+data.hargaSatuan>0?+data.hargaSatuan:(r.hargaPerkiraan||0),
      stokMinimum:0});
    if(!material)return null;
    r.materialId=material.id;}
  const hargaSatuan=+data.hargaSatuan>0?+data.hargaSatuan:(r.hargaPerkiraan||0);
  const gerakan=tambahGerakanStok({proyekId:r.proyekId,materialId:material.id,
    jenis:"masuk",jumlah:datang,tanggal:data.tanggal||hariIni(),
    pemasok:String(data.pemasok||r.pemasok||"").trim(),
    suratJalan:String(data.suratJalan||"").trim(),hargaSatuan});
  if(!gerakan)return null;
  r.jumlahDiterima=+( (r.jumlahDiterima||0)+datang ).toFixed(2);
  r.stokTerakhirId=gerakan.id;
  r.status=r.jumlahDiterima>=r.jumlah?"diterima":"diterima_sebagian";
  catatRiwayatRequest(r,r.status,
    `Barang datang ${datang} ${r.satuan} masuk stok`
    +(data.suratJalan?`, surat jalan ${data.suratJalan}`:"")
    +` (total diterima ${r.jumlahDiterima} dari ${r.jumlah})`);
  simpan();return r;}
function batalkanRequestMaterial(id,alasan=""){
  const r=S.requestMaterial.find(x=>x.id===id);
  if(!r||!["menunggu","disetujui","dipesan"].includes(r.status))return null;
  r.status="batal";
  catatRiwayatRequest(r,"batal",String(alasan||"").trim()||"Dibatalkan");
  simpan();return r;}
function teksRequestMaterialWA(r,namaProyek){
  const judul=r.status==="dipesan"||r.nomorPO
    ?`Pesanan barang (PO ${r.nomorPO||"-"})`:"Minta barang";
  return `${judul}${namaProyek?` — ${namaProyek}`:""}\n`+
   `- Barang: ${r.namaMaterial}\n- Jumlah: ${r.jumlah} ${r.satuan}\n`+
   (r.keperluan?`- Buat apa: ${r.keperluan}\n`:"")+
   (r.peminta?`- Diminta oleh: ${r.peminta}\n`:"")+
   (r.pemasok?`- Toko/pemasok: ${r.pemasok}\n`:"")+
   (r.hargaPerkiraan?`- Perkiraan: ${rp(r.hargaPerkiraan)}/${r.satuan} × ${r.jumlah} = ${rp(Math.round(r.jumlah*r.hargaPerkiraan))}\n`:"")+
   `- Status: ${LABEL_STATUS_REQUEST[r.status]||r.status}`;}

/* laporan foto progress 0/50/100% per pekerjaan */
const TAHAP_FOTO_PROGRESS=[0,50,100];
function fmtWaktuID(iso){
  const d=new Date(iso);if(isNaN(d))return iso||"-";
  const bagian=new Intl.DateTimeFormat("id-ID",{timeZone:"Asia/Jakarta",
    day:"numeric",month:"short",year:"numeric",hour:"2-digit",
    minute:"2-digit",hour12:false}).formatToParts(d);
  const ambil=t=>bagian.find(b=>b.type===t)?.value||"";
  return `${ambil("day")} ${ambil("month")} ${ambil("year")}, `+
    `${ambil("hour")}.${ambil("minute")} WIB`;}
function tambahFotoProgress(data={}){
  const pekerjaan=String(data.pekerjaan||"").trim();
  const tahap=+data.tahap;
  if(!pekerjaan||!TAHAP_FOTO_PROGRESS.includes(tahap)||!data.dataUrl)return null;
  const foto={id:uid(),proyekId:data.proyekId||proyekAktif,jenis:"progress",
    pekerjaan,tahap,keterangan:String(data.keterangan||""),
    nama:data.nama||"foto-progress",tanggal:hariIni(),
    waktu:data.waktu||new Date().toISOString(),dataUrl:data.dataUrl};
  S.foto.push(foto);simpan();return foto;}
function editFotoProgress(id,ubah={}){
  const foto=S.foto.find(f=>f.id===id&&f.jenis==="progress");if(!foto)return null;
  if(ubah.pekerjaan!=null&&String(ubah.pekerjaan).trim())
    foto.pekerjaan=String(ubah.pekerjaan).trim();
  if(ubah.tahap!=null&&TAHAP_FOTO_PROGRESS.includes(+ubah.tahap))
    foto.tahap=+ubah.tahap;
  if(ubah.keterangan!=null)foto.keterangan=String(ubah.keterangan);
  simpan();return foto;}
function hapusFotoProgress(id){const n=S.foto.length;
  S.foto=S.foto.filter(f=>!(f.id===id&&f.jenis==="progress"));
  if(S.foto.length!==n)simpan();return S.foto.length!==n;}
function daftarFotoProgress(proyekId,filterPekerjaan=""){
  return S.foto.filter(f=>f.proyekId===proyekId&&f.jenis==="progress"
      &&(!filterPekerjaan||f.pekerjaan===filterPekerjaan))
    .slice().sort((a,b)=>(a.tahap-b.tahap)
      ||String(a.waktu||a.tanggal||"").localeCompare(String(b.waktu||b.tanggal||"")));}

/* galian-timbunan sederhana per segmen (panjang x lebar x dalam) */
function volumeSegmenGalian(seg){
  return +(((+seg.panjang||0)*(+seg.lebar||0)*(+seg.dalam||0))).toFixed(2);}
function hitungGalianTimbunan(segmen,hargaPerM3){
  const daftar=(segmen||[]).map(s=>({...s,volume:volumeSegmenGalian(s)}));
  const totalGalian=+daftar.filter(s=>s.jenis!=="timbunan")
    .reduce((t,s)=>t+s.volume,0).toFixed(2);
  const totalTimbunan=+daftar.filter(s=>s.jenis==="timbunan")
    .reduce((t,s)=>t+s.volume,0).toFixed(2);
  const harga=+hargaPerM3||0;
  return {segmen:daftar,totalGalian,totalTimbunan,
    selisih:+(totalGalian-totalTimbunan).toFixed(2),hargaPerM3:harga,
    biayaGalian:Math.round(totalGalian*harga),
    biayaTimbunan:Math.round(totalTimbunan*harga),
    totalBiaya:Math.round((totalGalian+totalTimbunan)*harga)};}
function tambahSegmenGalian(data={}){
  const seg={id:uid(),proyekId:data.proyekId||proyekAktif,
    nama:String(data.nama||"").trim()||"Segmen tanpa nama",
    jenis:data.jenis==="timbunan"?"timbunan":"galian",
    panjang:+data.panjang||0,lebar:+data.lebar||0,dalam:+data.dalam||0};
  if(seg.panjang<=0||seg.lebar<=0||seg.dalam<=0)return null;
  S.galianTimbunan.push(seg);simpan();return seg;}
function editSegmenGalian(id,ubah={}){
  const seg=S.galianTimbunan.find(x=>x.id===id);if(!seg)return null;
  if(ubah.nama!=null&&String(ubah.nama).trim())seg.nama=String(ubah.nama).trim();
  if(ubah.jenis==="galian"||ubah.jenis==="timbunan")seg.jenis=ubah.jenis;
  ["panjang","lebar","dalam"].forEach(k=>{
    if(ubah[k]!=null&&+ubah[k]>0)seg[k]=+ubah[k];});
  simpan();return seg;}
function hapusSegmenGalian(id){const n=S.galianTimbunan.length;
  S.galianTimbunan=S.galianTimbunan.filter(x=>x.id!==id);
  if(S.galianTimbunan.length!==n)simpan();
  return S.galianTimbunan.length!==n;}
function teksGalianWA(hasil,namaProyek){
  return `Galian & timbunan${namaProyek?` — ${namaProyek}`:""}\n`+
   hasil.segmen.map(s=>`- ${s.nama} (${s.jenis}): ${s.panjang} x ${s.lebar} x ${s.dalam} m = ${s.volume} m³`).join("\n")+
   `\nTotal galian: ${hasil.totalGalian} m³\nTotal timbunan: ${hasil.totalTimbunan} m³`+
   `\nSelisih (galian - timbunan): ${hasil.selisih} m³`+
   `\nHarga: ${rp(hasil.hargaPerM3)}/m³ (ASUMSI bisa diubah)`+
   `\nTotal biaya: ${rp(hasil.totalBiaya)}`;}


/* ---------- 10 fitur kepakai harian: pengingat, kontrak/SPK, harga
   per toko, jadwal kerja, catatan harian, beton truk mixer, daftar alat,
   template penawaran, mode gelap + huruf besar, panduan pakai.
   Default umum, tanpa nama pribadi. Semua CRUD bebas. ---------- */
const TEMPLATE_PENAWARAN_AWAL=[
 {id:"tpl-plafon",nama:"Plafon gypsum 1 ruangan",bidang:"plafon",
  pekerjaan:"Plafon gypsum terpasang",satuan:"m²",harga:150000,
  panjang:4,lebar:3,catatan:"Contoh ukuran ruangan 4x3 m, ubah sesuai ukuran asli."},
 {id:"tpl-listrik",nama:"Titik listrik 1 rumah kecil",bidang:"listrik",
  pekerjaan:"Titik listrik (lampu/stopkontak)",satuan:"titik",harga:250000,
  panjang:10,lebar:1,catatan:"Contoh 10 titik, ubah jumlah titiknya."},
 {id:"tpl-las",nama:"Kanopi las 5x3 m",bidang:"las",
  pekerjaan:"Kanopi las terpasang",satuan:"m²",harga:350000,
  panjang:5,lebar:3,catatan:"Harga contoh ASUMSI, ubah sesuai bahan atap."},
 {id:"tpl-kamar-mandi",nama:"Renovasi kamar mandi",bidang:"keramik",
  pekerjaan:"Renovasi kamar mandi (keramik + sanitair dasar)",satuan:"m²",
  harga:1200000,panjang:2,lebar:1.5,
  catatan:"Harga contoh ASUMSI per m² lantai, cek kondisi asli dulu."},
 {id:"tpl-cat",nama:"Cat tembok 1 ruangan",bidang:"cat",
  pekerjaan:"Cat tembok (primer + 2 lapis)",satuan:"m²",harga:70000,
  panjang:12,lebar:3,catatan:"Contoh dinding keliling 12 m tinggi 3 m."},
 {id:"tpl-keramik",nama:"Pasang keramik lantai",bidang:"keramik",
  pekerjaan:"Pasang keramik (jasa + material)",satuan:"m²",harga:185000,
  panjang:5,lebar:4,catatan:"Contoh lantai 5x4 m."}];
const PANDUAN_PAKAI=[
 ["Beranda","Lihat pengingat dan ketuk tombol besar mau ngapain: absen, gajian, tambah pekerja, tambah proyek, hitung material, atau RAB/RAP. Proyek aktif bisa diganti di pilihan paling atas."],
 ["Absen","Pilih tanggal, lalu ketuk pecahan hari tiap orang: tidak masuk, setengah, 1, 1,5, atau 2 hari. Upah hari itu langsung kelihatan. Tambah/ubah/hapus pekerja ada di menu ini."],
 ["Gajian","Pilih minggu, total yang harus dibayar keluar di atas. Kasbon, borongan, THR, dan BPJS ikut terhitung. Kirim slip lewat WhatsApp atau cetak."],
 ["Hitung","Pilih jenis pekerjaan, isi ukuran, ketuk Hitung. Ada juga penawaran cepat, template penawaran, estimasi cepat, beton truk mixer, denah, dan pengubah satuan."],
 ["RAB/RAP","RAB adalah harga ke klien, RAP biaya riil internal. Selisihnya laba/rugi. Owner tidak bisa melihat RAP."],
 ["Lainnya","Stok material, minta barang, kontrak/SPK, invoice termin dan piutang, gantungan upah, ceklist serah terima, catatan K3, harga per toko, jadwal kerja, catatan harian (cuaca dan jam hilang hujan), daftar alat, katalog harga, foto, sinkron antar HP, tampilan, dan panduan ada di sini."],
 ["Peran & bidang","Peran hanya Mandor, Kontraktor, Tukang, Owner/Klien. Kalau Tukang, pilih bidang sendiri atau ketik bidang baru."],
 ["Data & backup","Data tersimpan di HP ini. Ekspor JSON buat cadangan, atau pakai sinkron antar HP di menu Lainnya."]];
function pengaturanPengingat(){
  S.pengaturanPengingat={hariTermin:7,ambangStok:5,
    ...(S.pengaturanPengingat||{})};
  return S.pengaturanPengingat;}
function aturPengingat(ubah={}){const p=pengaturanPengingat();
  if(ubah.hariTermin!=null)p.hariTermin=Math.max(0,Math.round(+ubah.hariTermin||0));
  if(ubah.ambangStok!=null)p.ambangStok=Math.max(0,+ubah.ambangStok||0);
  simpan();return p;}
function selisihHari(dari,sampai){
  const a=new Date(dari+"T00:00:00"),b=new Date(sampai+"T00:00:00");
  if(isNaN(a)||isNaN(b))return null;
  return Math.round((b-a)/864e5);}
function gajianTerdekat(proyekId,acuan){
  const p=S.proyek.find(x=>x.id===proyekId&&!x.terhapus)||proyek();
  if(!p)return null;
  acuan=acuan||hariIni();
  let batas=batasPeriodeGajian(p,acuan);
  if(batas.tanggalBayar<acuan)
    batas=batasPeriodeGajian(p,tambahHari(batas.tanggalBayar,2));
  const belum=S.periode.filter(x=>x.proyekId===p.id&&x.status!=="terbayar")
    .sort((a,b)=>a.tanggalBayar.localeCompare(b.tanggalBayar))[0]||null;
  return {tanggal:batas.tanggalBayar,hariLagi:selisihHari(acuan,batas.tanggalBayar),
    pola:labelPola(p),periodeMulai:batas.mulai,periodeSelesai:batas.selesai,
    periodeBelumTerbayar:belum?{tanggalBayar:belum.tanggalBayar,
      totalKewajiban:belum.totalKewajiban,status:belum.status}:null};}
function hitungPengingat(proyekId,acuan){
  acuan=acuan||hariIni();
  const set=pengaturanPengingat();
  const termin=S.termin.filter(t=>t.proyekId===proyekId&&t.status!=="lunas")
    .map(t=>({...t,hariLagi:t.tanggalJatuhTempo
      ?selisihHari(acuan,t.tanggalJatuhTempo):null}))
    .filter(t=>t.hariLagi==null||t.hariLagi<=set.hariTermin)
    .sort((a,b)=>(a.hariLagi??9999)-(b.hariLagi??9999));
  const kasbonPer={};
  S.kasbon.filter(k=>k.proyekId===proyekId&&k.sisa>0).forEach(k=>{
    const g=kasbonPer[k.pekerjaId]=kasbonPer[k.pekerjaId]||
      {pekerjaId:k.pekerjaId,nama:namaPekerja(k.pekerjaId),total:0,jumlahCatatan:0};
    g.total+=k.sisa;g.jumlahCatatan++;});
  const kasbon=Object.values(kasbonPer).sort((a,b)=>b.total-a.total);
  const stokMenipis=S.material.filter(m=>!m.terhapus).map(m=>{
      const stok=stokSekarang(proyekId,m.id);
      const ambang=Math.max(+m.stokMinimum||0,+set.ambangStok||0);
      return {materialId:m.id,nama:m.nama,satuan:m.satuan,stok,ambang};})
    .filter(x=>x.ambang>0&&x.stok<=x.ambang)
    .sort((a,b)=>a.stok-b.stok);
  const gajian=gajianTerdekat(proyekId,acuan);
  return {acuan,gajian,termin,kasbon,
    totalKasbon:kasbon.reduce((t,k)=>t+k.total,0),stokMenipis,
    jumlah:(gajian?1:0)+termin.length+kasbon.length+stokMenipis.length};}
/* kontrak / SPK sederhana */
function tambahKontrak(data={}){
  const pekerjaan=String(data.pekerjaan||"").trim();
  if(!pekerjaan||!(+data.nilai>0))return null;
  const k={id:uid(),proyekId:data.proyekId||proyekAktif,
    pihakPertama:String(data.pihakPertama||"").trim(),
    pihakKedua:String(data.pihakKedua||"").trim(),pekerjaan,
    nilai:+data.nilai,dpPersen:Math.min(100,Math.max(0,+data.dpPersen||0)),
    terminTeks:String(data.terminTeks||"").trim(),
    garansiHari:Math.max(0,Math.round(+data.garansiHari||0)),
    tanggal:data.tanggal||hariIni(),
    status:["draft","berjalan","selesai"].includes(data.status)?data.status:"draft"};
  S.kontrak=S.kontrak||[];S.kontrak.push(k);simpan();return k;}
function editKontrak(id,ubah={}){const k=(S.kontrak||[]).find(x=>x.id===id);
  if(!k)return null;
  ["pihakPertama","pihakKedua","pekerjaan","terminTeks"].forEach(f=>{
    if(ubah[f]!=null&&String(ubah[f]).trim())k[f]=String(ubah[f]).trim();});
  if(ubah.nilai!=null&&+ubah.nilai>0)k.nilai=+ubah.nilai;
  if(ubah.dpPersen!=null)k.dpPersen=Math.min(100,Math.max(0,+ubah.dpPersen||0));
  if(ubah.garansiHari!=null)k.garansiHari=Math.max(0,Math.round(+ubah.garansiHari||0));
  if(ubah.tanggal)k.tanggal=ubah.tanggal;
  if(["draft","berjalan","selesai"].includes(ubah.status))k.status=ubah.status;
  simpan();return k;}
function hapusKontrak(id){const n=(S.kontrak||[]).length;
  S.kontrak=(S.kontrak||[]).filter(x=>x.id!==id);
  if(S.kontrak.length!==n)simpan();return S.kontrak.length!==n;}
function hitungKontrak(k){const dp=Math.round((k.nilai||0)*(k.dpPersen||0)/100);
  return {nilai:k.nilai||0,dpPersen:k.dpPersen||0,dp,sisa:(k.nilai||0)-dp};}
function teksKontrakWA(k,namaProyek){const h=hitungKontrak(k);
  return `Kontrak / SPK sederhana${namaProyek?` — ${namaProyek}`:""}\n`+
   `Tanggal: ${fmtTanggalID(k.tanggal)}\n`+
   `Pihak pertama: ${k.pihakPertama||"-"}\nPihak kedua: ${k.pihakKedua||"-"}\n`+
   `Pekerjaan: ${k.pekerjaan}\nNilai pekerjaan: ${rp(h.nilai)}\n`+
   `DP ${h.dpPersen}%: ${rp(h.dp)}\nSisa sesudah DP: ${rp(h.sisa)}\n`+
   (k.terminTeks?`Pembayaran berikutnya: ${k.terminTeks}\n`:"")+
   `Garansi pekerjaan: ${k.garansiHari} hari sesudah selesai.\n`+
   `Status: ${k.status}.`;}
function kontrakCetakHTML(k,namaProyek){const h=hitungKontrak(k);
  return `<h1>Kontrak / SPK Sederhana</h1>
   <p>${namaProyek?esc(namaProyek)+" · ":""}${fmtTanggalID(k.tanggal)}</p>
   <p>Pihak pertama: <strong>${esc(k.pihakPertama||"-")}</strong><br>
   Pihak kedua: <strong>${esc(k.pihakKedua||"-")}</strong></p>
   <h2>Pekerjaan</h2><p>${esc(k.pekerjaan)}</p>
   <h2>Nilai dan pembayaran</h2>
   <p>Nilai pekerjaan: <strong>${rp(h.nilai)}</strong><br>
   DP ${h.dpPersen}%: <strong>${rp(h.dp)}</strong><br>
   Sisa sesudah DP: <strong>${rp(h.sisa)}</strong>
   ${k.terminTeks?`<br>Pembayaran berikutnya: ${esc(k.terminTeks)}`:""}</p>
   <h2>Garansi</h2><p>${k.garansiHari} hari sesudah pekerjaan selesai.</p>
   <p style="margin-top:48px">Pihak pertama &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Pihak kedua</p>
   <p style="margin-top:64px">( ${esc(k.pihakPertama||"................")} ) &nbsp;&nbsp;&nbsp; ( ${esc(k.pihakKedua||"................")} )</p>`;}
/* katalog harga per toko */
function tambahHargaToko(data={}){
  const material=data.materialId
    ?S.material.find(m=>m.id===data.materialId&&!m.terhapus):null;
  const namaMaterial=String(material?.nama||data.namaMaterial||"").trim();
  const toko=String(data.toko||"").trim();
  if(!namaMaterial||!toko||!(+data.harga>0))return null;
  const x={id:uid(),materialId:material?.id||null,namaMaterial,toko,
    harga:+data.harga,satuan:String(material?.satuan||data.satuan||"pcs").trim()||"pcs",
    tanggal:data.tanggal||hariIni(),
    kunciHarga:data.kunciHarga&&HARGA_AWAL[data.kunciHarga]!=null
      ?data.kunciHarga:""};
  S.hargaToko=S.hargaToko||[];S.hargaToko.push(x);simpan();return x;}
function editHargaToko(id,ubah={}){const x=(S.hargaToko||[]).find(v=>v.id===id);
  if(!x)return null;
  if(ubah.toko!=null&&String(ubah.toko).trim())x.toko=String(ubah.toko).trim();
  if(ubah.namaMaterial!=null&&String(ubah.namaMaterial).trim()&&!x.materialId)
    x.namaMaterial=String(ubah.namaMaterial).trim();
  if(ubah.harga!=null&&+ubah.harga>0)x.harga=+ubah.harga;
  if(ubah.satuan!=null&&String(ubah.satuan).trim())x.satuan=String(ubah.satuan).trim();
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.kunciHarga!=null)x.kunciHarga=
    HARGA_AWAL[ubah.kunciHarga]!=null?ubah.kunciHarga:"";
  simpan();return x;}
function hapusHargaToko(id){const n=(S.hargaToko||[]).length;
  S.hargaToko=(S.hargaToko||[]).filter(x=>x.id!==id);
  if(S.hargaToko.length!==n)simpan();return S.hargaToko.length!==n;}
function ringkasanHargaToko(){
  const grup={};
  (S.hargaToko||[]).forEach(x=>{
    const kunci=x.materialId||x.namaMaterial.toLowerCase();
    const g=grup[kunci]=grup[kunci]||{kunci,materialId:x.materialId,
      namaMaterial:x.namaMaterial,satuan:x.satuan,daftar:[]};
    g.daftar.push(x);});
  return Object.values(grup).map(g=>{
    g.daftar.sort((a,b)=>a.harga-b.harga);
    g.termurah=g.daftar[0]||null;
    g.selisih=g.daftar.length>1
      ?g.daftar[g.daftar.length-1].harga-g.daftar[0].harga:0;
    return g;}).sort((a,b)=>a.namaMaterial.localeCompare(b.namaMaterial));}
function pakaiHargaToko(id){const x=(S.hargaToko||[]).find(v=>v.id===id);
  if(!x)return null;
  let dipakai=[];
  if(x.materialId){const m=S.material.find(v=>v.id===x.materialId);
    if(m){m.harga=x.harga;dipakai.push("material "+m.nama);}}
  if(x.kunciHarga&&HARGA_AWAL[x.kunciHarga]!=null){
    S.harga[x.kunciHarga]=x.harga;dipakai.push("katalog "+x.kunciHarga);}
  if(!dipakai.length){
    let m=S.material.find(v=>!v.terhapus
      &&v.nama.toLowerCase()===x.namaMaterial.toLowerCase());
    if(!m)m=tambahMaterialBaru({nama:x.namaMaterial,satuan:x.satuan,harga:x.harga});
    else m.harga=x.harga;
    x.materialId=m.id;dipakai.push("material "+m.nama);}
  simpan();return {hargaToko:x,dipakai};}
/* jadwal kalender pekerja x proyek x tanggal */
function tambahJadwalKerja(data={}){
  if(!data.pekerjaId||!data.tanggal)return null;
  if(!S.pekerja.some(o=>o.id===data.pekerjaId&&!o.terhapus))return null;
  const x={id:uid(),pekerjaId:data.pekerjaId,
    proyekId:data.proyekId||proyekAktif,tanggal:data.tanggal,
    catatan:String(data.catatan||"").trim()};
  S.jadwalKerja=S.jadwalKerja||[];S.jadwalKerja.push(x);simpan();return x;}
function editJadwalKerja(id,ubah={}){const x=(S.jadwalKerja||[]).find(v=>v.id===id);
  if(!x)return null;
  if(ubah.pekerjaId&&S.pekerja.some(o=>o.id===ubah.pekerjaId&&!o.terhapus))
    x.pekerjaId=ubah.pekerjaId;
  if(ubah.proyekId)x.proyekId=ubah.proyekId;
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.catatan!=null)x.catatan=String(ubah.catatan).trim();
  simpan();return x;}
function hapusJadwalKerja(id){const n=(S.jadwalKerja||[]).length;
  S.jadwalKerja=(S.jadwalKerja||[]).filter(x=>x.id!==id);
  if(S.jadwalKerja.length!==n)simpan();return S.jadwalKerja.length!==n;}
function daftarJadwalKerja(proyekId){
  const semua=(S.jadwalKerja||[]).slice()
    .sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  const hitung={};
  semua.forEach(x=>{const k=x.pekerjaId+"|"+x.tanggal;
    hitung[k]=(hitung[k]||0)+1;});
  return semua.filter(x=>!proyekId||x.proyekId===proyekId).map(x=>({...x,
    namaPekerja:namaPekerja(x.pekerjaId),
    namaProyek:S.proyek.find(p=>p.id===x.proyekId)?.nama||"-",
    bentrok:hitung[x.pekerjaId+"|"+x.tanggal]>1}));}
function bentrokJadwalKerja(){
  const grup={};
  (S.jadwalKerja||[]).forEach(x=>{const k=x.pekerjaId+"|"+x.tanggal;
    (grup[k]=grup[k]||[]).push(x);});
  return Object.values(grup).filter(g=>g.length>1).map(g=>({
    pekerjaId:g[0].pekerjaId,namaPekerja:namaPekerja(g[0].pekerjaId),
    tanggal:g[0].tanggal,jumlah:g.length,
    proyekIds:[...new Set(g.map(x=>x.proyekId))]}));}
/* catatan harian proyek */
function terapkanCuacaCatatan(x,data){
  /* Cuaca terstruktur nempel catatan harian (bukan modul terpisah):
     kondisi cerah/mendung/hujan ringan/hujan lebat + jam hilang.
     Teks cuaca lama tetap terbaca; kondisi invalid ditolak jelas. */
  const jam=data.jamHilang!=null?+data.jamHilang||0:(+x.jamHilang||0);
  if(jam<0)throw new Error("Jam hilang tidak boleh negatif");
  if(data.kondisiCuaca==="__kosong"){
    x.kondisiCuaca="";x.cuaca="";x.jamHilang=jam;return x;}
  if(data.kondisiCuaca!=null&&String(data.kondisiCuaca).trim()!==""){
    const c=cuacaHarian(x.tanggal,data.kondisiCuaca,jam);
    x.kondisiCuaca=c.kondisi;x.cuaca=LABEL_CUACA[c.kondisi];
    x.jamHilang=c.jamHilang;return x;}
  if(data.cuaca!=null&&String(data.cuaca).trim()!==""){
    const teks=String(data.cuaca).trim();
    const k=normalisasiKondisiCuaca(teks);
    x.kondisiCuaca=k||"";x.cuaca=k?LABEL_CUACA[k]:teks;
    x.jamHilang=jam;return x;}
  if(x.kondisiCuaca==null)
    x.kondisiCuaca=normalisasiKondisiCuaca(x.cuaca)||"";
  x.jamHilang=jam;return x;}
function tambahCatatanHarian(data={}){
  const pekerjaan=String(data.pekerjaan||"").trim();
  if(!pekerjaan)return null;
  const x={id:uid(),proyekId:data.proyekId||proyekAktif,
    tanggal:data.tanggal||hariIni(),cuaca:"",kondisiCuaca:"",
    jamHilang:0,pekerjaan,kendala:String(data.kendala||"").trim(),
    fotoDataUrl:data.fotoDataUrl||""};
  terapkanCuacaCatatan(x,data);
  S.catatanHarian=S.catatanHarian||[];S.catatanHarian.push(x);simpan();return x;}
function editCatatanHarian(id,ubah={}){const x=(S.catatanHarian||[]).find(v=>v.id===id);
  if(!x)return null;
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  ["pekerjaan","kendala"].forEach(f=>{
    if(ubah[f]!=null&&String(ubah[f]).trim())x[f]=String(ubah[f]).trim();});
  terapkanCuacaCatatan(x,ubah);
  if(ubah.fotoDataUrl!=null)x.fotoDataUrl=ubah.fotoDataUrl;
  simpan();return x;}
function hapusCatatanHarian(id){const n=(S.catatanHarian||[]).length;
  S.catatanHarian=(S.catatanHarian||[]).filter(x=>x.id!==id);
  if(S.catatanHarian.length!==n)simpan();return S.catatanHarian.length!==n;}
function teksCatatanHarianWA(x,namaProyek){
  return `Catatan harian${namaProyek?` — ${namaProyek}`:""}\n`+
   `${fmtTanggalID(x.tanggal)}${labelCuacaCatatan(x)
     ?` · cuaca ${labelCuacaCatatan(x)}`:""}\n`+
   `Pekerjaan: ${x.pekerjaan}\n`+
   (x.kendala?`Kendala: ${x.kendala}\n`:"Kendala: tidak ada\n")+
   (x.fotoDataUrl?"Foto terlampir di aplikasi.":"");}
function catatanHarianCetakHTML(proyekId,namaProyek){
  const daftar=(S.catatanHarian||[]).filter(x=>x.proyekId===proyekId)
    .slice().sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  return `<h1>Catatan Harian Proyek — ${esc(namaProyek||"")}</h1>`+
   (daftar.length?daftar.map(x=>`<div style="page-break-inside:avoid;margin-bottom:18px">
     <h2>${fmtTanggalID(x.tanggal)}${labelCuacaCatatan(x)
       ?` · cuaca ${esc(labelCuacaCatatan(x))}`:""}</h2>
     <p>Pekerjaan: ${esc(x.pekerjaan)}<br>Kendala: ${esc(x.kendala||"tidak ada")}</p>
     ${x.fotoDataUrl?`<img src="${x.fotoDataUrl}" alt="Foto catatan harian" style="max-width:100%;height:auto">`:""}
     </div>`).join(""):"<p>Belum ada catatan harian.</p>");}
/* ---------- modul lapangan v4 (AJI): invoice/piutang termin,
   gantungan upah, ceklist serah terima, K3, cuaca terstruktur.
   Kontrak angka persis lapangan.py v4; penolakan jelas pakai Error
   yang ditampilkan UI sebagai toast. Default umum, tanpa nama pribadi. */
const KONDISI_CUACA=["cerah","mendung","hujan_ringan","hujan_lebat"];
const LABEL_CUACA={cerah:"cerah",mendung:"mendung",
  hujan_ringan:"hujan ringan",hujan_lebat:"hujan lebat"};
function normalisasiKondisiCuaca(nilai){
  const kunci=String(nilai||"").trim().toLowerCase()
    .replace(/[\s-]+/g,"_");
  return KONDISI_CUACA.includes(kunci)?kunci:null;}
function cuacaHarian(tanggal,kondisi,jamHilang=0){
  /* Cuaca + jam hilang karena hujan; aturan bayar hujan TIDAK
     di-hardcode (tidak ada aturan baku, kesepakatan proyek) —
     jam hilang hanya dicatat, tidak memotong upah otomatis. */
  const k=normalisasiKondisiCuaca(kondisi);
  if(!k)throw new Error(
    "Kondisi cuaca harus cerah, mendung, hujan ringan, atau hujan lebat");
  const jam=+jamHilang||0;
  if(jam<0)throw new Error("Jam hilang tidak boleh negatif");
  return {tanggal:tanggal||hariIni(),kondisi:k,jamHilang:jam};}
function labelCuacaCatatan(x){
  if(!x)return "";
  const dasar=x.kondisiCuaca&&LABEL_CUACA[x.kondisiCuaca]
    ?LABEL_CUACA[x.kondisiCuaca]:(x.cuaca||"");
  const jam=+x.jamHilang||0;
  return dasar+(jam>0?` · jam hilang ${fmtHari(jam)} jam`:"");}
function migrasiLapanganV4(state){
  state=state||S;
  ["invoiceTermin","gantunganUpah","ceklistSerahTerima","catatanK3"]
    .forEach(k=>{if(!Array.isArray(state[k]))state[k]=[];});
  (state.catatanHarian||[]).forEach(x=>{
    if(x.kondisiCuaca==null)
      x.kondisiCuaca=normalisasiKondisiCuaca(x.cuaca)||"";
    if(x.jamHilang==null)x.jamHilang=0;});
  state.invoiceTermin.forEach(inv=>{
    inv.dibayar=Math.min(Math.max(0,+inv.dibayar||0),+inv.nilai||0);
    inv.status=statusInvoiceTermin(inv);
    if(!Array.isArray(inv.riwayatBayar))inv.riwayatBayar=[];});
  state.gantunganUpah.forEach(g=>{
    if(g.status!=="dilepas")g.status="ditahan";
    g.sisa=g.status==="dilepas"?0:Math.max(0,+(g.sisa??g.jumlah)||0);});
  state.ceklistSerahTerima.forEach(c=>{
    c.item=(Array.isArray(c.item)?c.item:[])
      .map(i=>buatItemCeklist(i.cek,i.hasil,i.id));});
  state.catatanK3.forEach(k=>{k.peringatan=peringatanK3(k);});
  return state;}
/* invoice termin / piutang */
function statusInvoiceTermin(inv){
  const nilai=+inv?.nilai||0,dibayar=+inv?.dibayar||0;
  return nilai>0&&dibayar>=nilai?"lunas":dibayar>0?"sebagian":"terbit";}
function nomorInvoiceBerikutnya(proyekId){
  const dipakai=new Set((S.invoiceTermin||[]).map(x=>x.nomor));
  let maks=0;
  (S.invoiceTermin||[]).filter(x=>x.proyekId===proyekId).forEach(x=>{
    const m=String(x.nomor||"").match(/(\d+)$/);
    if(m)maks=Math.max(maks,+m[1]);});
  let n=maks+1,nomor;
  do{nomor="INV-"+String(n).padStart(3,"0");n++;}
  while(dipakai.has(nomor));
  return nomor;}
function tambahInvoiceTermin(data={}){
  const proyekId=data.proyekId||proyekAktif;
  const nilai=Math.round(+data.nilai||0);
  if(nilai<=0)throw new Error("Nilai invoice harus lebih dari Rp0");
  const dibayar=Math.round(+data.dibayar||0);
  if(dibayar<0||dibayar>nilai)
    throw new Error("Pembayaran melebihi nilai invoice — ditolak");
  const tanggal=data.tanggal||hariIni();
  const x={id:uid(),proyekId,
    nomor:String(data.nomor||"").trim()||nomorInvoiceBerikutnya(proyekId),
    nilai,tanggal,
    jatuhTempo:data.jatuhTempo||data.tanggalJatuhTempo||tanggal,
    terminKe:Math.max(1,Math.round(+data.terminKe||1)),
    dibayar,status:"terbit",
    riwayatBayar:Array.isArray(data.riwayatBayar)?data.riwayatBayar:[]};
  x.status=statusInvoiceTermin(x);
  S.invoiceTermin=S.invoiceTermin||[];S.invoiceTermin.push(x);
  simpan();return x;}
function editInvoiceTermin(id,ubah={}){
  const x=(S.invoiceTermin||[]).find(v=>v.id===id);if(!x)return null;
  if(ubah.nilai!=null){
    const nilai=Math.round(+ubah.nilai||0);
    if(nilai<=0)throw new Error("Nilai invoice harus lebih dari Rp0");
    if(nilai<x.dibayar)throw new Error(
      `Nilai invoice tidak boleh lebih kecil dari yang sudah dibayar (${rp(x.dibayar)})`);
    x.nilai=nilai;}
  if(ubah.nomor!=null&&String(ubah.nomor).trim())
    x.nomor=String(ubah.nomor).trim();
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.jatuhTempo||ubah.tanggalJatuhTempo)
    x.jatuhTempo=ubah.jatuhTempo||ubah.tanggalJatuhTempo;
  if(ubah.terminKe!=null)
    x.terminKe=Math.max(1,Math.round(+ubah.terminKe||1));
  x.status=statusInvoiceTermin(x);simpan();return x;}
function hapusInvoiceTermin(id){
  const n=(S.invoiceTermin||[]).length;
  S.invoiceTermin=(S.invoiceTermin||[]).filter(x=>x.id!==id);
  if(S.invoiceTermin.length!==n)simpan();
  return S.invoiceTermin.length!==n;}
function bayarInvoiceTermin(id,jumlah,tanggal){
  const x=(S.invoiceTermin||[]).find(v=>v.id===id);if(!x)return null;
  const j=Math.round(+jumlah||0);
  if(j<=0)throw new Error("Pembayaran harus lebih dari Rp0");
  const sisa=x.nilai-x.dibayar;
  if(j>sisa)throw new Error(
    `Pembayaran melebihi sisa invoice ${rp(sisa)} — ditolak, tidak tercatat`);
  x.dibayar+=j;
  x.riwayatBayar=[...(x.riwayatBayar||[]),
    {tanggal:tanggal||hariIni(),jumlah:j}];
  x.status=statusInvoiceTermin(x);simpan();return x;}
function piutangTermin(proyekId,acuan){
  acuan=acuan||hariIni();
  const daftar=(S.invoiceTermin||[])
    .filter(x=>!proyekId||x.proyekId===proyekId)
    .map(x=>{const sisa=x.nilai-x.dibayar;
      const telatHari=Math.max(selisihHari(x.jatuhTempo,acuan)||0,0);
      return {...x,sisa,telatHari,
        statusTampil:sisa<=0?"lunas":telatHari>0?"telat":x.status};})
    .filter(x=>x.sisa>0)
    .sort((a,b)=>String(a.jatuhTempo).localeCompare(String(b.jatuhTempo)));
  return {daftar,
    totalPiutang:daftar.reduce((t,x)=>t+x.sisa,0),
    totalTelat:daftar.filter(x=>x.telatHari>0)
      .reduce((t,x)=>t+x.sisa,0)};}
function teksInvoiceWA(x,namaProyek){
  const sisa=x.nilai-x.dibayar;
  return `Invoice ${x.nomor}${namaProyek?` — ${namaProyek}`:""}\n`+
   `Termin ke-${x.terminKe} · tanggal ${fmtTanggalID(x.tanggal)}\n`+
   `Jatuh tempo: ${fmtTanggalID(x.jatuhTempo)}\n`+
   `Nilai: ${rp(x.nilai)}\nSudah dibayar: ${rp(x.dibayar)}\n`+
   `Sisa: ${rp(sisa)} (${x.status})`;}
function invoiceCetakHTML(x,namaProyek){
  if(!x)return "<h1>Invoice tidak ditemukan</h1>";
  const sisa=x.nilai-x.dibayar;
  return `<h1>Invoice ${esc(x.nomor)} — ${esc(namaProyek||"")}</h1>
   <p>Termin ke-${x.terminKe} · tanggal ${fmtTanggalID(x.tanggal)} ·
   jatuh tempo ${fmtTanggalID(x.jatuhTempo)} · status ${esc(x.status)}</p>
   <p>Nilai invoice: <strong>${rp(x.nilai)}</strong><br>
   Sudah dibayar: ${rp(x.dibayar)}<br>
   Sisa piutang: <strong>${rp(sisa)}</strong></p>`+
   ((x.riwayatBayar||[]).length?`<h2>Riwayat pembayaran</h2>`+
     tabel(["Tanggal","Jumlah"],x.riwayatBayar.map(r=>
      `<tr><td>${fmtTanggalID(r.tanggal)}</td>
       <td class="kanan">${rp(r.jumlah)}</td></tr>`).join(""))
    :"<p>Belum ada pembayaran.</p>");}
/* gantungan upah: hak ditahan, terpisah dari kasbon */
function tambahGantunganUpah(data={}){
  const org=S.pekerja.find(o=>o.id===data.pekerjaId&&!o.terhapus);
  if(!org)return null;
  const jumlah=Math.round(+data.jumlah||0);
  if(jumlah<=0)throw new Error("Gantungan harus lebih dari Rp0");
  const tanggal=data.tanggal||hariIni();
  const tanggalLepas=data.tanggalLepas||tanggal;
  if(tanggalLepas<tanggal)throw new Error(
    "Tanggal lepas tidak boleh sebelum tanggal gantungan");
  const x={id:uid(),pekerjaId:org.id,
    proyekId:data.proyekId||proyekAktif,jumlah,sisa:jumlah,
    tanggal,tanggalLepas,
    catatan:String(data.catatan||"").trim()
      ||"hak minggu pertama ditahan",
    status:"ditahan",tanggalDilepas:""};
  S.gantunganUpah=S.gantunganUpah||[];S.gantunganUpah.push(x);
  simpan();return x;}
function editGantunganUpah(id,ubah={}){
  const x=(S.gantunganUpah||[]).find(v=>v.id===id);if(!x)return null;
  const tanggal=ubah.tanggal||x.tanggal;
  const tanggalLepas=ubah.tanggalLepas||x.tanggalLepas;
  if(tanggalLepas<tanggal)throw new Error(
    "Tanggal lepas tidak boleh sebelum tanggal gantungan");
  if(ubah.pekerjaId&&S.pekerja.some(o=>o.id===ubah.pekerjaId&&!o.terhapus))
    x.pekerjaId=ubah.pekerjaId;
  if(ubah.jumlah!=null){
    const jumlah=Math.round(+ubah.jumlah||0);
    if(jumlah<=0)throw new Error("Gantungan harus lebih dari Rp0");
    x.jumlah=jumlah;
    if(x.status!=="dilepas")x.sisa=jumlah;}
  x.tanggal=tanggal;x.tanggalLepas=tanggalLepas;
  if(ubah.catatan!=null)x.catatan=String(ubah.catatan).trim();
  simpan();return x;}
function hapusGantunganUpah(id){
  const n=(S.gantunganUpah||[]).length;
  S.gantunganUpah=(S.gantunganUpah||[]).filter(x=>x.id!==id);
  if(S.gantunganUpah.length!==n)simpan();
  return S.gantunganUpah.length!==n;}
function lepasGantunganUpah(id,tanggalHariIni){
  const x=(S.gantunganUpah||[]).find(v=>v.id===id);if(!x)return null;
  if(x.status==="dilepas")return x;
  const acuan=tanggalHariIni||hariIni();
  if(acuan<x.tanggalLepas)throw new Error(
    `Belum tanggal lepas gantungan — baru bisa dilepas ${fmtTanggalID(x.tanggalLepas)}`);
  x.sisa=0;x.status="dilepas";x.tanggalDilepas=acuan;
  simpan();return x;}
function ringkasanGantungan(proyekId){
  const semua=(S.gantunganUpah||[])
    .filter(x=>!proyekId||x.proyekId===proyekId)
    .map(x=>({...x,namaPekerja:namaPekerja(x.pekerjaId)}))
    .sort((a,b)=>String(a.tanggalLepas).localeCompare(String(b.tanggalLepas)));
  const ditahan=semua.filter(x=>x.status!=="dilepas");
  const dilepas=semua.filter(x=>x.status==="dilepas");
  return {ditahan,dilepas,
    totalDitahan:ditahan.reduce((t,x)=>t+(+x.sisa||0),0),
    totalDilepas:dilepas.reduce((t,x)=>t+(+x.jumlah||0),0)};}
/* ceklist serah terima per bidang */
const CEKLIST_SERAH_TERIMA={
  plafon:["rata tidak bergelombang","sambungan tidak retak",
    "tidak ada noda air","lis rapi","sekrup tidak menonjol"],
  keramik:["tidak kopong diketuk","nat penuh rapi","pola lurus",
    "tidak retak","kemiringan area basah ke floor drain"],
  listrik:["saklar/stopkontak/lampu berfungsi","MCB tidak trip",
    "tidak ada kabel terbuka","grounding ada","posisi rapi"],
  plumbing:["tekanan stabil","kran/shower/flush berfungsi",
    "tidak bocor sambungan","aliran air lancar"],
  cat:["warna merata","tidak belang","sudut rapi","tidak menetes"],
  batu:["dinding tegak lurus","plester rata","acian halus",
    "tidak retak rambut"]};
function templateCeklist(bidang){
  return (CEKLIST_SERAH_TERIMA[bidang]||[]).slice();}
function buatItemCeklist(cek,hasil,id){
  return {id:id||uid(),cek:String(cek||"").trim(),
    hasil:hasil===true||hasil==="lolos"?"lolos"
      :hasil===false||hasil==="gagal"?"gagal":"belum"};}
function nilaiCeklist(item){
  const daftar=Array.isArray(item)?item:[];
  return {siap:daftar.length>0
      &&daftar.every(i=>i.hasil==="lolos"),
    lolos:daftar.filter(i=>i.hasil==="lolos").map(i=>i.cek),
    gagal:daftar.filter(i=>i.hasil==="gagal").map(i=>i.cek),
    belumDicek:daftar.filter(i=>i.hasil!=="lolos"&&i.hasil!=="gagal")
      .map(i=>i.cek)};}
function tambahCeklistSerahTerima(data={}){
  const bidang=String(data.bidang||"keramik").trim()||"keramik";
  let item;
  if(Array.isArray(data.item))
    item=data.item.map(i=>typeof i==="string"
      ?buatItemCeklist(i):buatItemCeklist(i.cek,i.hasil,i.id))
      .filter(i=>i.cek);
  else item=templateCeklist(bidang).map(c=>buatItemCeklist(c));
  (Array.isArray(data.itemTambahan)?data.itemTambahan:[])
    .forEach(c=>{const t=String(c||"").trim();
      if(t&&!item.some(i=>i.cek.toLowerCase()===t.toLowerCase()))
        item.push(buatItemCeklist(t));});
  const x={id:uid(),proyekId:data.proyekId||proyekAktif,bidang,
    ruangan:String(data.ruangan||"").trim(),
    tanggal:data.tanggal||hariIni(),
    catatan:String(data.catatan||"").trim(),item};
  S.ceklistSerahTerima=S.ceklistSerahTerima||[];
  S.ceklistSerahTerima.push(x);simpan();return x;}
function editCeklistSerahTerima(id,ubah={}){
  const x=(S.ceklistSerahTerima||[]).find(v=>v.id===id);
  if(!x)return null;
  if(ubah.ruangan!=null)x.ruangan=String(ubah.ruangan).trim();
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.catatan!=null)x.catatan=String(ubah.catatan).trim();
  if(Array.isArray(ubah.item))
    x.item=ubah.item.map(i=>buatItemCeklist(i.cek,i.hasil,i.id))
      .filter(i=>i.cek);
  simpan();return x;}
function hapusCeklistSerahTerima(id){
  const n=(S.ceklistSerahTerima||[]).length;
  S.ceklistSerahTerima=(S.ceklistSerahTerima||[])
    .filter(x=>x.id!==id);
  if(S.ceklistSerahTerima.length!==n)simpan();
  return S.ceklistSerahTerima.length!==n;}
function aturHasilItemCeklist(id,itemId,hasil){
  const x=(S.ceklistSerahTerima||[]).find(v=>v.id===id);
  const i=x?.item.find(v=>v.id===itemId);
  if(!i||!["lolos","gagal","belum"].includes(hasil))return null;
  i.hasil=hasil;simpan();return x;}
function tambahItemCeklist(id,cek){
  const x=(S.ceklistSerahTerima||[]).find(v=>v.id===id);
  const t=String(cek||"").trim();
  if(!x||!t)return null;
  if(x.item.some(i=>i.cek.toLowerCase()===t.toLowerCase()))
    throw new Error("Item cek itu sudah ada di ceklist ini");
  x.item.push(buatItemCeklist(t));simpan();return x;}
function hapusItemCeklist(id,itemId){
  const x=(S.ceklistSerahTerima||[]).find(v=>v.id===id);
  if(!x)return false;
  const n=x.item.length;
  x.item=x.item.filter(i=>i.id!==itemId);
  if(x.item.length!==n)simpan();
  return x.item.length!==n;}
function teksCeklistWA(x,namaProyek){
  const n=nilaiCeklist(x.item);
  return `Ceklist serah terima ${labelBidang(x.bidang)}`+
   `${x.ruangan?` — ${x.ruangan}`:""}`+
   `${namaProyek?` (${namaProyek})`:""}\n`+
   `${fmtTanggalID(x.tanggal)} · ${n.siap
     ?"SIAP serah terima (semua lolos)"
     :"BELUM siap serah terima"}\n`+
   x.item.map(i=>`${i.hasil==="lolos"?"✅":i.hasil==="gagal"?"❌":"⬜"} ${i.cek}`).join("\n")+
   (x.catatan?`\nCatatan: ${x.catatan}`:"");}
function ceklistCetakHTML(x,namaProyek){
  if(!x)return "<h1>Ceklist tidak ditemukan</h1>";
  const n=nilaiCeklist(x.item);
  return `<h1>Ceklist Serah Terima ${esc(labelBidang(x.bidang))}`+
   `${x.ruangan?` — ${esc(x.ruangan)}`:""}</h1>
   <p>${esc(namaProyek||"")} · ${fmtTanggalID(x.tanggal)} ·
   <strong>${n.siap?"SIAP serah terima (semua lolos)"
     :"BELUM siap serah terima"}</strong></p>`+
   tabel(["Item cek","Hasil"],x.item.map(i=>
    `<tr><td>${esc(i.cek)}</td><td>${i.hasil==="lolos"?"✅ lolos"
      :i.hasil==="gagal"?"❌ gagal":"⬜ belum dicek"}</td></tr>`).join(""))+
   (x.catatan?`<p>Catatan: ${esc(x.catatan)}</p>`:"");}
/* catatan K3 / kecelakaan */
function peringatanK3(x){
  return x&&x.korban&&x.bpjsTerdaftar===false
    ?"⚠️ korban belum terdaftar BPJS Jakon":"";}
function tambahCatatanK3(data={}){
  const kejadian=String(data.kejadian||"").trim();
  if(!kejadian)throw new Error("Kejadian K3 wajib diisi");
  const x={id:uid(),proyekId:data.proyekId||proyekAktif,
    tanggal:data.tanggal||hariIni(),kejadian,
    korban:String(data.korban||"").trim(),
    tindakan:String(data.tindakan||"").trim(),
    bpjsTerdaftar:data.bpjsTerdaftar===true?true
      :data.bpjsTerdaftar===false?false:null,peringatan:""};
  x.peringatan=peringatanK3(x);
  S.catatanK3=S.catatanK3||[];S.catatanK3.push(x);
  simpan();return x;}
function editCatatanK3(id,ubah={}){
  const x=(S.catatanK3||[]).find(v=>v.id===id);if(!x)return null;
  if(ubah.kejadian!=null){
    const kejadian=String(ubah.kejadian).trim();
    if(!kejadian)throw new Error("Kejadian K3 wajib diisi");
    x.kejadian=kejadian;}
  if(ubah.tanggal)x.tanggal=ubah.tanggal;
  if(ubah.korban!=null)x.korban=String(ubah.korban).trim();
  if(ubah.tindakan!=null)x.tindakan=String(ubah.tindakan).trim();
  if(ubah.bpjsTerdaftar!==undefined)
    x.bpjsTerdaftar=ubah.bpjsTerdaftar===true?true
      :ubah.bpjsTerdaftar===false?false:null;
  x.peringatan=peringatanK3(x);simpan();return x;}
function hapusCatatanK3(id){
  const n=(S.catatanK3||[]).length;
  S.catatanK3=(S.catatanK3||[]).filter(x=>x.id!==id);
  if(S.catatanK3.length!==n)simpan();
  return S.catatanK3.length!==n;}
function teksK3WA(x,namaProyek){
  return `Catatan K3${namaProyek?` — ${namaProyek}`:""}\n`+
   `${fmtTanggalID(x.tanggal)} · ${x.kejadian}\n`+
   (x.korban?`Korban: ${x.korban}\n`:"")+
   (x.tindakan?`Tindakan: ${x.tindakan}\n`:"")+
   `BPJS: ${x.bpjsTerdaftar===true?"terdaftar"
     :x.bpjsTerdaftar===false?"belum terdaftar":"belum diketahui"}`+
   (peringatanK3(x)?`\n${peringatanK3(x)}`:"");}
/* beton truk mixer */
function hitungBetonMixer(data={}){
  const volumeElemen=data.volumeLangsung!=null&&+data.volumeLangsung>0
    ?+data.volumeLangsung
    :(+data.panjang||0)*(+data.lebar||0)*(+data.tebal||0)
      *Math.max(1,Math.round(+data.jumlahElemen||1));
  const wastePct=Math.max(0,+data.wastePct||0);
  const volumePesan=+(volumeElemen*(1+wastePct/100)).toFixed(2);
  const kapasitas=Math.max(0.5,+data.kapasitasTruk||7);
  const jumlahTruk=volumePesan>0?Math.ceil(volumePesan/kapasitas):0;
  const hargaPerM3=data.hargaPerM3!=null?+data.hargaPerM3
    :harga("beton_mixer_m3");
  const biayaBeton=Math.round(volumePesan*hargaPerM3);
  const pakaiPompa=!!data.pakaiPompa;
  const biayaPompa=pakaiPompa
    ?(data.biayaPompa!=null?+data.biayaPompa:harga("pompa_beton")):0;
  return {volumeElemen:+volumeElemen.toFixed(2),wastePct,volumePesan,
    kapasitasTruk:kapasitas,jumlahTruk,
    isiTrukTerakhir:jumlahTruk
      ?+(volumePesan-kapasitas*(jumlahTruk-1)).toFixed(2):0,
    hargaPerM3,biayaBeton,pakaiPompa,biayaPompa,
    total:biayaBeton+biayaPompa,
    catatan:"Harga beton mixer dan pompa ASUMSI bisa diubah, cek batching plant daerahmu. Volume pesan sudah termasuk waste."};}
function teksBetonMixerWA(h,namaProyek){
  return `Beton truk mixer${namaProyek?` — ${namaProyek}`:""}\n`+
   `Volume elemen: ${h.volumeElemen} m³ + waste ${h.wastePct}% = pesan ${h.volumePesan} m³\n`+
   `Truk kapasitas ${h.kapasitasTruk} m³: ${h.jumlahTruk} truk (truk terakhir ${h.isiTrukTerakhir} m³)\n`+
   `Beton ${rp(h.hargaPerM3)}/m³ (ASUMSI) = ${rp(h.biayaBeton)}\n`+
   (h.pakaiPompa?`Pompa beton: ${rp(h.biayaPompa)} (ASUMSI)\n`:"Tanpa pompa.\n")+
   `Total: ${rp(h.total)}`;}
/* daftar alat */
const KONDISI_ALAT=["baik","perlu servis","rusak","hilang"];
function tambahAlat(data={}){
  const nama=String(data.nama||"").trim();if(!nama)return null;
  const x={id:uid(),nama,pemilik:String(data.pemilik||"").trim(),
    proyekId:data.proyekId||proyekAktif||"",
    lokasi:String(data.lokasi||"").trim(),
    kondisi:KONDISI_ALAT.includes(data.kondisi)?data.kondisi:"baik"};
  S.alat=S.alat||[];S.alat.push(x);simpan();return x;}
function editAlat(id,ubah={}){const x=(S.alat||[]).find(v=>v.id===id);
  if(!x)return null;
  ["nama","pemilik","lokasi"].forEach(f=>{
    if(ubah[f]!=null&&String(ubah[f]).trim())x[f]=String(ubah[f]).trim();});
  if(ubah.proyekId!=null)x.proyekId=ubah.proyekId;
  if(KONDISI_ALAT.includes(ubah.kondisi))x.kondisi=ubah.kondisi;
  simpan();return x;}
function hapusAlat(id){const n=(S.alat||[]).length;
  S.alat=(S.alat||[]).filter(x=>x.id!==id);
  if(S.alat.length!==n)simpan();return S.alat.length!==n;}
/* template penawaran per bidang */
function tambahTemplatePenawaran(data={}){
  const nama=String(data.nama||"").trim();
  const pekerjaan=String(data.pekerjaan||"").trim();
  if(!nama||!pekerjaan)return null;
  const x={id:uid(),nama,bidang:data.bidang||"umum",pekerjaan,
    satuan:String(data.satuan||"m²").trim()||"m²",harga:+data.harga||0,
    panjang:+data.panjang||0,lebar:+data.lebar||0,
    catatan:String(data.catatan||"").trim()};
  S.templatePenawaran=S.templatePenawaran||[];
  S.templatePenawaran.push(x);simpan();return x;}
function editTemplatePenawaran(id,ubah={}){
  const x=(S.templatePenawaran||[]).find(v=>v.id===id);if(!x)return null;
  ["nama","pekerjaan","satuan","catatan","bidang"].forEach(f=>{
    if(ubah[f]!=null&&String(ubah[f]).trim())x[f]=String(ubah[f]).trim();});
  ["harga","panjang","lebar"].forEach(f=>{
    if(ubah[f]!=null&&+ubah[f]>=0)x[f]=+ubah[f];});
  simpan();return x;}
function hapusTemplatePenawaran(id){
  const n=(S.templatePenawaran||[]).length;
  S.templatePenawaran=(S.templatePenawaran||[]).filter(x=>x.id!==id);
  if(S.templatePenawaran.length!==n)simpan();
  return S.templatePenawaran.length!==n;}
function terapkanTemplatePenawaran(id){
  const t=(S.templatePenawaran||[]).find(x=>x.id===id);if(!t)return null;
  let jasa=S.hargaJasa.find(j=>j.nama.toLowerCase()===t.pekerjaan.toLowerCase());
  if(!jasa)jasa=tambahHargaJasaBaru({nama:t.pekerjaan,satuan:t.satuan,harga:t.harga});
  else editHargaJasa(jasa.id,{satuan:t.satuan,harga:t.harga});
  const hasil={templateId:t.id,jasaId:jasa.id,nama:t.pekerjaan,
    satuan:t.satuan,harga:t.harga,panjang:t.panjang,lebar:t.lebar,
    catatan:t.catatan};
  if(typeof window!=="undefined")window._pwTemplate=hasil;
  simpan();return hasil;}
/* mode gelap + ukuran huruf */
function pengaturanTampilan(){
  S.tampilan={tema:"terang",huruf:"biasa",...(S.tampilan||{})};
  if(!["terang","gelap"].includes(S.tampilan.tema))S.tampilan.tema="terang";
  if(!["biasa","besar","sangat-besar"].includes(S.tampilan.huruf))
    S.tampilan.huruf="biasa";
  return S.tampilan;}
function aturTampilan(ubah={}){const t=pengaturanTampilan();
  if(["terang","gelap"].includes(ubah.tema))t.tema=ubah.tema;
  if(["biasa","besar","sangat-besar"].includes(ubah.huruf))t.huruf=ubah.huruf;
  simpan();terapkanTampilan();return t;}
function terapkanTampilan(){
  const t=pengaturanTampilan();
  try{
    document.documentElement.dataset.tema=t.tema;
    document.documentElement.dataset.huruf=t.huruf;
    document.body.classList.toggle("tema-gelap",t.tema==="gelap");
    document.body.classList.toggle("huruf-besar",t.huruf==="besar");
    document.body.classList.toggle("huruf-sangat-besar",t.huruf==="sangat-besar");
  }catch(e){/* stub tes tanpa DOM penuh */}
  return t;}

/* ---------- tampilan 10 fitur ---------- */
function vPengingat(){const p=proyek();if(!p)return "";
  const r=hitungPengingat(p.id),set=pengaturanPengingat();
  const baris=[];
  if(r.gajian)baris.push(`<div class="riwayat-kartu"><div>💵 <strong>Gajian terdekat</strong><br>
    ${fmtTanggalID(r.gajian.tanggal)} (${r.gajian.hariLagi===0?"hari ini":r.gajian.hariLagi+" hari lagi"}) · ${esc(r.gajian.pola)}
    ${r.gajian.periodeBelumTerbayar?`<br>Periode belum dibayar: bayar ${fmtTanggalID(r.gajian.periodeBelumTerbayar.tanggalBayar)} · ${rp(r.gajian.periodeBelumTerbayar.totalKewajiban)}`:""}</div>
    <button class="sekunder" onclick="keView('bayar')">Buka gajian</button></div>`);
  r.termin.forEach(t=>baris.push(`<div class="riwayat-kartu"><div>🧾 <strong>Termin: ${esc(t.nama)}</strong><br>
    ${rp(t.jumlah)} · ${t.tanggalJatuhTempo
      ?(t.hariLagi<0?`⚠️ lewat ${-t.hariLagi} hari (jatuh tempo ${fmtTanggalID(t.tanggalJatuhTempo)})`
        :t.hariLagi===0?"jatuh tempo hari ini":`jatuh tempo ${fmtTanggalID(t.tanggalJatuhTempo)} (${t.hariLagi} hari lagi)`)
      :"belum ada tanggal jatuh tempo"}</div>
    <button class="sekunder" onclick="keView('lainnya','formTermin')">Buka termin</button></div>`));
  if(internal())r.kasbon.forEach(k=>baris.push(
    `<div class="riwayat-kartu"><div>🤲 <strong>Kasbon belum lunas: ${esc(k.nama)}</strong><br>
     Sisa ${rp(k.total)} dari ${k.jumlahCatatan} catatan</div>
     <button class="sekunder" onclick="keView('bayar')">Buka kasbon</button></div>`));
  if(internal())r.stokMenipis.forEach(x=>baris.push(
    `<div class="riwayat-kartu"><div>📦 <strong>Stok menipis: ${esc(x.nama)}</strong><br>
     Sisa ${x.stok} ${esc(x.satuan)} (ambang ${x.ambang} ${esc(x.satuan)})</div>
     <button class="sekunder" onclick="keView('lainnya')">Buka stok</button></div>`));
  return `<div class="kartu"><h2>🔔 Pengingat</h2>
   ${baris.length?baris.join(""):'<p class="besar">Tidak ada yang mendesak. Gajian, termin, kasbon, dan stok aman.</p>'}
   ${internal()?`<details class="lipat"><summary>Atur pengingat</summary>
    <label>Termin diingatkan berapa hari sebelum jatuh tempo?</label>
    <input id="pgHariTermin" type="number" min="0" value="${set.hariTermin}">
    <label>Stok dianggap menipis kalau sisa berapa atau kurang? (berlaku umum, stok minimum per material tetap dipakai kalau lebih besar)</label>
    <input id="pgAmbangStok" type="number" min="0" step="any" value="${set.ambangStok}">
    <button class="tombol-besar" onclick="simpanPengingatUI()">Simpan pengaturan pengingat</button>
   </details>`:""}</div>`;}
window.simpanPengingatUI=()=>{aturPengingat({
    hariTermin:+$("#pgHariTermin").value||0,
    ambangStok:+$("#pgAmbangStok").value||0});
  toast("Pengaturan pengingat tersimpan");render();};
function vKontrak(){const p=proyek();if(!p)return "";
  const daftar=(S.kontrak||[]).filter(k=>k.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
  const edit=daftar.find(k=>k.id===window._editKontrak);
  return `<div class="kartu"><h2>📝 Kontrak / SPK Sederhana</h2>
  <p class="redup">Kesepakatan tertulis pihak, pekerjaan, nilai, DP, termin, dan garansi. Bisa dicetak dan dikirim WhatsApp.</p>
  ${daftar.length?daftar.map(k=>{const h=hitungKontrak(k);return `<div class="kartu-orang">
    <div class="nama-orang">${esc(k.pekerjaan)}</div>
    <div class="besar">${esc(k.pihakPertama||"-")} ↔ ${esc(k.pihakKedua||"-")} · ${fmtTanggalID(k.tanggal)} · ${esc(k.status)}<br>
    Nilai <strong>${rp(h.nilai)}</strong> · DP ${h.dpPersen}% ${rp(h.dp)} · sisa ${rp(h.sisa)} · garansi ${k.garansiHari} hari
    ${k.terminTeks?`<br>Termin: ${esc(k.terminTeks)}`:""}</div>
    <div class="baris-tombol">
     <button class="sekunder" onclick="cetakLaporan('kontrak','${k.id}')">🖨 Cetak SPK</button>
     <button class="sekunder" onclick="kirimWAKontrak('${k.id}')">📲 WhatsApp</button>
     ${internal()?`<button class="sekunder" onclick="window._editKontrak='${k.id}';render();gulirKe('formKontrak')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusKontrakUI('${k.id}')">🗑 Hapus</button>`:""}
    </div></div>`;}).join(""):'<p class="besar">Belum ada kontrak/SPK.</p>'}
  ${internal()?`<details class="lipat" id="formKontrak" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah kontrak/SPK":"➕ Tambah kontrak/SPK"}</summary>
   <label>Pihak pertama (mis. nama klien)</label><input id="ktPihak1" value="${esc(edit?.pihakPertama||p.klien||"")}">
   <label>Pihak kedua (mis. nama mandor/pemborong)</label><input id="ktPihak2" value="${esc(edit?.pihakKedua||"")}">
   <label>Pekerjaan</label><input id="ktPekerjaan" value="${esc(edit?.pekerjaan||"")}" placeholder="mis. Renovasi dapur 3x4 m">
   <label>Nilai pekerjaan (Rp)</label><input id="ktNilai" type="number" value="${edit?.nilai??""}">
   <label>DP (%)</label><input id="ktDp" type="number" step="any" value="${edit?.dpPersen??30}">
   <label>Pembayaran berikutnya / termin</label><input id="ktTermin" value="${esc(edit?.terminTeks||"")}" placeholder="mis. 40% saat keramik selesai, 30% saat serah terima">
   <label>Garansi (hari sesudah selesai)</label><input id="ktGaransi" type="number" value="${edit?.garansiHari??30}">
   <label>Tanggal</label><input id="ktTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Status</label><select id="ktStatus">
    ${["draft","berjalan","selesai"].map(s=>`<option value="${s}" ${edit?.status===s?"selected":""}>${s}</option>`).join("")}</select>
   <div class="baris-tombol"><button onclick="simpanKontrakUI()">${edit?"Simpan perubahan":"➕ Simpan kontrak"}</button>
   ${edit?'<button class="sekunder" onclick="window._editKontrak=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanKontrakUI=()=>{const data={pihakPertama:$("#ktPihak1").value,
    pihakKedua:$("#ktPihak2").value,pekerjaan:$("#ktPekerjaan").value,
    nilai:+$("#ktNilai").value||0,dpPersen:+$("#ktDp").value||0,
    terminTeks:$("#ktTermin").value,garansiHari:+$("#ktGaransi").value||0,
    tanggal:$("#ktTanggal").value,status:$("#ktStatus").value};
  const hasil=window._editKontrak?editKontrak(window._editKontrak,data)
    :tambahKontrak(data);
  if(!hasil)return toast("Isi pekerjaan dan nilai kontrak dulu");
  window._editKontrak=null;toast("Kontrak/SPK tersimpan");render();};
window.hapusKontrakUI=id=>{const k=(S.kontrak||[]).find(x=>x.id===id);if(!k)return;
  if(!confirm(`Hapus kontrak "${k.pekerjaan}"?`))return;
  hapusKontrak(id);toast("Kontrak dihapus");render();};
window.kirimWAKontrak=id=>{const k=(S.kontrak||[]).find(x=>x.id===id);if(!k)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksKontrakWA(k,proyek()?.nama)),"_blank");};
function vHargaToko(){if(!internal())return "";
  const ringkasan=ringkasanHargaToko();
  const bahan=S.material.filter(m=>!m.terhapus);
  const edit=(S.hargaToko||[]).find(x=>x.id===window._editHargaToko);
  return `<div class="kartu"><h2>🏪 Harga per Toko Langganan</h2>
  <p class="redup">Catat harga material di tiap toko, yang termurah kelihatan.
  Ketuk "Pakai harga ini" supaya harga material/katalog utama ikut berubah.</p>
  ${ringkasan.length?ringkasan.map(g=>`<div class="kartu-orang">
    <div class="nama-orang">${esc(g.namaMaterial)}</div>
    ${g.daftar.map(x=>`<div class="riwayat-kartu"><div>
      ${x.id===g.termurah.id?"🏆 <strong>Termurah</strong> · ":""}${esc(x.toko)} ·
      <strong>${rp(x.harga)}/${esc(x.satuan)}</strong> · ${fmtTanggalID(x.tanggal)}</div>
      <div class="baris-tombol">
       <button class="sekunder" onclick="pakaiHargaTokoUI('${x.id}')">Pakai harga ini</button>
       <button class="sekunder" onclick="window._editHargaToko='${x.id}';render();gulirKe('formHargaToko')">✏️ Ubah</button>
       <button class="bahaya" onclick="hapusHargaTokoUI('${x.id}')">🗑 Hapus</button>
      </div></div>`).join("")}
    ${g.selisih?`<p class="besar">Selisih termurah ke termahal: ${rp(g.selisih)}/${esc(g.satuan)}</p>`:""}
   </div>`).join(""):'<p class="besar">Belum ada harga toko dicatat.</p>'}
  <details class="lipat" id="formHargaToko" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah harga toko":"➕ Catat harga toko"}</summary>
   <label>Material terdaftar (boleh kosong, isi nama di bawah)</label>
   <select id="htMaterial"><option value="">— nama bebas —</option>
    ${bahan.map(m=>`<option value="${m.id}" ${edit?.materialId===m.id?"selected":""}>${esc(m.nama)}</option>`).join("")}</select>
   <label>Nama material bebas</label><input id="htNama" value="${esc(edit&&!edit.materialId?edit.namaMaterial:"")}" placeholder="mis. Semen 50 kg">
   <label>Toko</label><input id="htToko" value="${esc(edit?.toko||"")}" placeholder="mis. Toko Berkah">
   <label>Harga (Rp per satuan)</label><input id="htHarga" type="number" value="${edit?.harga??""}">
   <label>Satuan</label><input id="htSatuan" value="${esc(edit?.satuan||"pcs")}">
   <label>Tanggal harga</label><input id="htTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Sambungkan ke katalog kalkulator (boleh kosong)</label>
   <select id="htKunci"><option value="">— tidak disambungkan —</option>
    ${Object.keys(HARGA_AWAL).map(k=>`<option value="${k}" ${edit?.kunciHarga===k?"selected":""}>${esc((HARGA_INFO[k]||[k])[0])}</option>`).join("")}</select>
   <div class="baris-tombol"><button onclick="simpanHargaTokoUI()">${edit?"Simpan perubahan":"➕ Simpan harga toko"}</button>
   ${edit?'<button class="sekunder" onclick="window._editHargaToko=null;render()">Batal ubah</button>':""}</div>
  </details></div>`;}
window.simpanHargaTokoUI=()=>{const data={materialId:$("#htMaterial").value||null,
    namaMaterial:$("#htNama").value,toko:$("#htToko").value,
    harga:+$("#htHarga").value||0,satuan:$("#htSatuan").value,
    tanggal:$("#htTanggal").value,kunciHarga:$("#htKunci").value};
  const hasil=window._editHargaToko?editHargaToko(window._editHargaToko,data)
    :tambahHargaToko(data);
  if(!hasil)return toast("Isi material, toko, dan harga dulu");
  window._editHargaToko=null;toast("Harga toko tersimpan");render();};
window.hapusHargaTokoUI=id=>{if(!confirm("Hapus catatan harga toko ini?"))return;
  hapusHargaToko(id);toast("Harga toko dihapus");render();};
window.pakaiHargaTokoUI=id=>{const hasil=pakaiHargaToko(id);
  toast(hasil?`Harga ${rp(hasil.hargaToko.harga)} dipakai ke ${hasil.dipakai.join(", ")}`
    :"Harga toko tidak ditemukan");render();};
function vJadwalKerja(){const p=proyek();if(!p)return "";
  const daftar=daftarJadwalKerja();
  const edit=daftar.find(x=>x.id===window._editJadwal);
  const perTanggal={};
  daftar.forEach(x=>(perTanggal[x.tanggal]=perTanggal[x.tanggal]||[]).push(x));
  return `<div class="kartu"><h2>🗓️ Jadwal Kerja</h2>
  <p class="redup">Siapa kerja di proyek mana hari apa. Satu orang dijadwalkan
  dua kali di hari yang sama ditandai ⚠️ bentrok.</p>
  ${Object.keys(perTanggal).length?Object.keys(perTanggal).sort().map(tgl=>
   `<h3>${fmtTanggalID(tgl)}</h3>${perTanggal[tgl].map(x=>`<div class="riwayat-kartu">
     <div><strong>${esc(x.namaPekerja)}</strong> · ${esc(x.namaProyek)}
     ${x.bentrok?' <span class="badge">⚠️ bentrok hari ini</span>':""}
     ${x.catatan?`<br>${esc(x.catatan)}`:""}</div>
     ${internal()?`<div class="baris-tombol">
      <button class="sekunder" onclick="window._editJadwal='${x.id}';render();gulirKe('formJadwal')">✏️ Ubah</button>
      <button class="bahaya" onclick="hapusJadwalUI('${x.id}')">🗑 Hapus</button></div>`:""}
    </div>`).join("")}`).join("")
   :'<p class="besar">Belum ada jadwal kerja.</p>'}
  ${internal()?`<details class="lipat" id="formJadwal" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah jadwal":"➕ Tambah jadwal"}</summary>
   <label>Pekerja</label><select id="jdPekerja">
    ${S.pekerja.filter(pekerjaAktif).map(o=>`<option value="${o.id}" ${edit?.pekerjaId===o.id?"selected":""}>${esc(o.nama)} (${esc(labelPekerja(o))})</option>`).join("")}</select>
   <label>Proyek</label><select id="jdProyek">
    ${proyekTerdaftar().map(x=>`<option value="${x.id}" ${(edit?.proyekId||p.id)===x.id?"selected":""}>${esc(x.nama)}</option>`).join("")}</select>
   <label>Tanggal</label><input id="jdTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Catatan (boleh kosong)</label><input id="jdCatatan" value="${esc(edit?.catatan||"")}" placeholder="mis. pasang plafon kamar">
   <div class="baris-tombol"><button onclick="simpanJadwalUI()">${edit?"Simpan perubahan":"➕ Simpan jadwal"}</button>
   ${edit?'<button class="sekunder" onclick="window._editJadwal=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanJadwalUI=()=>{const data={pekerjaId:$("#jdPekerja").value,
    proyekId:$("#jdProyek").value,tanggal:$("#jdTanggal").value,
    catatan:$("#jdCatatan").value};
  const hasil=window._editJadwal?editJadwalKerja(window._editJadwal,data)
    :tambahJadwalKerja(data);
  if(!hasil)return toast("Pilih pekerja dan tanggal dulu");
  window._editJadwal=null;
  const bentrok=daftarJadwalKerja().find(x=>x.id===hasil.id)?.bentrok;
  toast(bentrok?"Jadwal tersimpan, tapi orang ini bentrok di hari itu":"Jadwal tersimpan");
  render();};
window.hapusJadwalUI=id=>{if(!confirm("Hapus jadwal ini?"))return;
  hapusJadwalKerja(id);toast("Jadwal dihapus");render();};
function vCatatanHarian(){const p=proyek();if(!p)return "";
  const daftar=(S.catatanHarian||[]).filter(x=>x.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
  const edit=daftar.find(x=>x.id===window._editCatatan);
  return `<div class="kartu"><h2>📓 Catatan Harian Proyek</h2>
  <p class="redup">Cuaca, jam hilang karena hujan, pekerjaan hari ini,
  kendala, dan foto. Buat laporan ke owner.</p>
  <div class="baris-tombol">
   <button class="sekunder" onclick="cetakLaporan('catatan-harian')">🖨 Cetak catatan harian</button>
  </div>
  ${daftar.length?daftar.map(x=>`<div class="kartu-orang">
    <div class="nama-orang">${fmtTanggalID(x.tanggal)}${labelCuacaCatatan(x)?` · cuaca ${esc(labelCuacaCatatan(x))}`:""}</div>
    <div class="besar">Pekerjaan: ${esc(x.pekerjaan)}<br>Kendala: ${esc(x.kendala||"tidak ada")}</div>
    ${x.fotoDataUrl?`<img src="${x.fotoDataUrl}" alt="Foto catatan harian ${fmtTanggalID(x.tanggal)}" loading="lazy" style="width:100%;border-radius:12px;margin-top:8px">`:""}
    <div class="baris-tombol">
     <button class="sekunder" onclick="kirimWACatatan('${x.id}')">📲 WhatsApp</button>
     ${internal()?`<button class="sekunder" onclick="window._editCatatan='${x.id}';render();gulirKe('formCatatan')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusCatatanUI('${x.id}')">🗑 Hapus</button>`:""}
    </div></div>`).join(""):'<p class="besar">Belum ada catatan harian.</p>'}
  ${internal()?`<details class="lipat" id="formCatatan" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah catatan harian":"➕ Tambah catatan hari ini"}</summary>
   <label>Tanggal</label><input id="chTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Cuaca hari ini</label><select id="chCuaca">
    ${edit&&!edit.kondisiCuaca&&edit.cuaca
      ?`<option value="" selected>Teks lama: ${esc(edit.cuaca)} (tetap)</option>`:""}
    ${KONDISI_CUACA.map(k=>`<option value="${k}" ${(edit?edit.kondisiCuaca===k:k==="cerah")?"selected":""}>${LABEL_CUACA[k]}</option>`).join("")}
    <option value="__kosong" ${edit&&!edit.kondisiCuaca&&!edit.cuaca?"selected":""}>Tidak dicatat</option>
   </select>
   <label>Jam hilang karena hujan (jam, boleh 0)</label>
   <input id="chJamHilang" type="number" min="0" step="0.5" value="${edit?.jamHilang??0}">
   <p class="redup">Jam hilang hanya dicatat buat laporan. Bayar atau
   tidaknya jam hujan ikut kesepakatan proyek — aplikasi tidak
   memotong upah otomatis.</p>
   <label>Pekerjaan hari ini</label><input id="chPekerjaan" value="${esc(edit?.pekerjaan||"")}" placeholder="mis. cor dak lantai 2">
   <label>Kendala (boleh kosong)</label><input id="chKendala" value="${esc(edit?.kendala||"")}" placeholder="mis. material datang terlambat">
   <label>📷 Foto (boleh kosong)</label><input id="chFoto" type="file" accept="image/*" capture="environment">
   <div class="baris-tombol"><button onclick="simpanCatatanUI()">${edit?"Simpan perubahan":"➕ Simpan catatan"}</button>
   ${edit?'<button class="sekunder" onclick="window._editCatatan=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanCatatanUI=async()=>{let foto="";
  const f=$("#chFoto").files[0];
  if(f){try{foto=await kompresFoto(f);}
    catch(e){return toast("Foto gagal diproses: "+e.message);}}
  const data={tanggal:$("#chTanggal").value,
    kondisiCuaca:$("#chCuaca").value,
    jamHilang:+$("#chJamHilang").value||0,
    pekerjaan:$("#chPekerjaan").value,kendala:$("#chKendala").value};
  if(foto)data.fotoDataUrl=foto;
  try{
    const hasil=window._editCatatan?editCatatanHarian(window._editCatatan,data)
      :tambahCatatanHarian(data);
    if(!hasil)return toast("Isi pekerjaan hari ini dulu");
  }catch(e){return toast(e.message);}
  window._editCatatan=null;toast("Catatan harian tersimpan");render();};
window.hapusCatatanUI=id=>{if(!confirm("Hapus catatan harian ini?"))return;
  hapusCatatanHarian(id);toast("Catatan dihapus");render();};
window.kirimWACatatan=id=>{const x=(S.catatanHarian||[]).find(v=>v.id===id);
  if(!x)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksCatatanHarianWA(x,proyek()?.nama)),"_blank");};
/* ---------- tampilan modul lapangan v4 ---------- */
function vInvoiceTermin(){const p=proyek();
  if(!p||peran()==="tukang")return "";
  const daftar=(S.invoiceTermin||[]).filter(x=>x.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
  const piutang=piutangTermin(p.id);
  const edit=daftar.find(x=>x.id===window._editInvoice);
  return `<div class="kartu"><h2>🧾 Invoice Termin & Piutang</h2>
  <p class="redup">Tagihan termin ke klien. Yang belum dibayar kelihatan
  sisa dan telatnya. Owner bisa lihat, mandor/kontraktor yang mengubah.</p>
  <p class="besar">Total piutang: <strong>${rp(piutang.totalPiutang)}</strong>
  ${piutang.totalTelat?`<br><span class="merah">⚠️ Sudah telat: <strong>${rp(piutang.totalTelat)}</strong></span>`:""}</p>
  ${daftar.length?daftar.map(x=>{const sisa=x.nilai-x.dibayar;
    const telat=sisa>0?Math.max(selisihHari(x.jatuhTempo,hariIni())||0,0):0;
    return `<div class="kartu-orang">
    <div class="nama-orang">${esc(x.nomor)} · termin ke-${x.terminKe}
    ${sisa<=0?'<span class="badge">✅ lunas</span>'
      :telat?`<span class="badge">⚠️ telat ${telat} hari</span>`
      :`<span class="badge">${esc(x.status)}</span>`}</div>
    <div class="besar">Nilai <strong>${rp(x.nilai)}</strong> ·
    sudah dibayar ${rp(x.dibayar)} · sisa <strong>${rp(sisa)}</strong><br>
    Tanggal ${fmtTanggalID(x.tanggal)} · jatuh tempo ${fmtTanggalID(x.jatuhTempo)}</div>
    ${internal()&&sisa>0?`<label>Bayar berapa? (Rp)</label>
     <input id="invBayar-${x.id}" type="number" inputmode="numeric"
      placeholder="mis. 10000000">
     <button class="tombol-besar" onclick="bayarInvoiceUI('${x.id}')">💵 Catat pembayaran</button>`:""}
    <div class="baris-tombol">
     <button class="sekunder" onclick="cetakLaporan('invoice','${x.id}')">🖨 Cetak invoice</button>
     <button class="sekunder" onclick="kirimWAInvoice('${x.id}')">📲 WhatsApp</button>
     ${internal()?`<button class="sekunder" onclick="window._editInvoice='${x.id}';render();gulirKe('formInvoice')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusInvoiceUI('${x.id}')">🗑 Hapus</button>`:""}
    </div></div>`;}).join("")
   :'<p class="besar">Belum ada invoice termin.</p>'}
  ${internal()?`<details class="lipat" id="formInvoice" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah invoice":"➕ Buat invoice termin"}</summary>
   <label>Nomor invoice (kosongkan = nomor otomatis)</label>
   <input id="invNomor" value="${esc(edit?.nomor||"")}" placeholder="otomatis, mis. INV-001">
   <label>Termin ke-</label>
   <input id="invTerminKe" type="number" min="1" value="${edit?.terminKe??(daftar.length+1)}">
   <label>Nilai invoice (Rp)</label>
   <input id="invNilai" type="number" inputmode="numeric" value="${edit?.nilai??""}" placeholder="mis. 30000000">
   <label>Tanggal invoice</label>
   <input id="invTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Jatuh tempo</label>
   <input id="invJatuhTempo" type="date" value="${edit?.jatuhTempo||tambahHari(hariIni(),7)}">
   <div class="baris-tombol"><button onclick="simpanInvoiceUI()">${edit?"Simpan perubahan":"➕ Simpan invoice"}</button>
   ${edit?'<button class="sekunder" onclick="window._editInvoice=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanInvoiceUI=()=>{try{
  const data={nomor:$("#invNomor").value,
    terminKe:+$("#invTerminKe").value||1,
    nilai:+$("#invNilai").value||0,tanggal:$("#invTanggal").value,
    jatuhTempo:$("#invJatuhTempo").value};
  if(window._editInvoice)editInvoiceTermin(window._editInvoice,data);
  else tambahInvoiceTermin(data);
  window._editInvoice=null;toast("Invoice termin tersimpan");render();
 }catch(e){toast(e.message);}};
window.bayarInvoiceUI=id=>{try{
  const jumlah=+document.getElementById("invBayar-"+id)?.value||0;
  const x=bayarInvoiceTermin(id,jumlah);
  toast(x.status==="lunas"?`Invoice ${x.nomor} lunas 🎉`
    :`Pembayaran tercatat, sisa ${rp(x.nilai-x.dibayar)}`);
  render();}catch(e){toast(e.message);}};
window.hapusInvoiceUI=id=>{const x=(S.invoiceTermin||[])
    .find(v=>v.id===id);if(!x)return;
  if(!confirm(`Hapus invoice ${x.nomor}?`))return;
  hapusInvoiceTermin(id);toast("Invoice dihapus");render();};
window.kirimWAInvoice=id=>{const x=(S.invoiceTermin||[])
    .find(v=>v.id===id);if(!x)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksInvoiceWA(x,proyek()?.nama)),"_blank");};
function vGantunganUpah(){const p=proyek();
  if(!p||!internal())return "";
  const r=ringkasanGantungan(p.id);
  const semua=[...r.ditahan,...r.dilepas];
  const edit=semua.find(x=>x.id===window._editGantungan);
  const baris=x=>`<div class="kartu-orang">
    <div class="nama-orang">${esc(x.namaPekerja)}
    ${x.status==="dilepas"?'<span class="badge">✅ sudah dilepas</span>'
      :'<span class="badge">🔒 masih ditahan</span>'}</div>
    <div class="besar">Gantungan <strong>${rp(x.jumlah)}</strong>
    ${x.status!=="dilepas"?`· sisa ditahan <strong>${rp(x.sisa)}</strong>`:""}<br>
    Tanggal ${fmtTanggalID(x.tanggal)} · bisa dilepas mulai
    <strong>${fmtTanggalID(x.tanggalLepas)}</strong>
    ${x.tanggalDilepas?`<br>Dilepas ${fmtTanggalID(x.tanggalDilepas)}`:""}
    ${x.catatan?`<br>${esc(x.catatan)}`:""}</div>
    ${x.status!=="dilepas"
      ?`<button class="tombol-besar" onclick="lepasGantunganUI('${x.id}')">🔓 Lepas gantungan ${rp(x.sisa)}</button>`:""}
    <div class="baris-tombol">
     <button class="sekunder" onclick="window._editGantungan='${x.id}';render();gulirKe('formGantungan')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusGantunganUI('${x.id}')">🗑 Hapus</button>
    </div></div>`;
  return `<div class="kartu"><h2>🔒 Gantungan Upah</h2>
  <p class="redup">Hak upah yang ditahan sementara, ada tanggal lepasnya.
  Ini <strong>bukan kasbon</strong> dan tidak dicampur ke kasbon.</p>
  <p class="besar">Total masih ditahan: <strong>${rp(r.totalDitahan)}</strong>
  ${r.totalDilepas?`<br>Sudah dilepas: ${rp(r.totalDilepas)}`:""}</p>
  ${r.ditahan.length?`<h3>Masih ditahan</h3>${r.ditahan.map(baris).join("")}`:""}
  ${r.dilepas.length?`<h3>Sudah dilepas</h3>${r.dilepas.map(baris).join("")}`:""}
  ${!semua.length?'<p class="besar">Belum ada gantungan upah.</p>':""}
  <details class="lipat" id="formGantungan" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah gantungan":"➕ Catat gantungan upah"}</summary>
   <label>Pekerja</label><select id="gtPekerja">
    ${S.pekerja.filter(pekerjaAktif).map(o=>`<option value="${o.id}" ${edit?.pekerjaId===o.id?"selected":""}>${esc(o.nama)} (${esc(labelPekerja(o))})</option>`).join("")}</select>
   <label>Jumlah ditahan (Rp)</label>
   <input id="gtJumlah" type="number" inputmode="numeric" value="${edit?.jumlah??""}" placeholder="mis. 1100000">
   <label>Tanggal gantungan</label>
   <input id="gtTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Tanggal lepas (baru bisa dilepas mulai tanggal ini)</label>
   <input id="gtTanggalLepas" type="date" value="${edit?.tanggalLepas||tambahHari(hariIni(),30)}">
   <label>Catatan</label>
   <input id="gtCatatan" value="${esc(edit?.catatan||"")}" placeholder="mis. hak minggu pertama ditahan">
   <div class="baris-tombol"><button onclick="simpanGantunganUI()">${edit?"Simpan perubahan":"➕ Simpan gantungan"}</button>
   ${edit?'<button class="sekunder" onclick="window._editGantungan=null;render()">Batal ubah</button>':""}</div>
  </details></div>`;}
window.simpanGantunganUI=()=>{try{
  const data={pekerjaId:$("#gtPekerja").value,
    jumlah:+$("#gtJumlah").value||0,tanggal:$("#gtTanggal").value,
    tanggalLepas:$("#gtTanggalLepas").value,
    catatan:$("#gtCatatan").value};
  const hasil=window._editGantungan
    ?editGantunganUpah(window._editGantungan,data)
    :tambahGantunganUpah(data);
  if(!hasil)return toast("Pilih pekerja dulu");
  window._editGantungan=null;toast("Gantungan upah tersimpan");render();
 }catch(e){toast(e.message);}};
window.lepasGantunganUI=id=>{try{
  const x=lepasGantunganUpah(id);
  toast(`Gantungan ${namaPekerja(x.pekerjaId)} ${rp(x.jumlah)} sudah dilepas`);
  render();}catch(e){toast(e.message);}};
window.hapusGantunganUI=id=>{if(!confirm("Hapus catatan gantungan ini?"))return;
  hapusGantunganUpah(id);toast("Gantungan dihapus");render();};
function vCeklistSerahTerima(){const p=proyek();if(!p)return "";
  const daftar=(S.ceklistSerahTerima||[]).filter(x=>x.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
  const edit=daftar.find(x=>x.id===window._editCeklist);
  const bidangPilihan=[...Object.keys(CEKLIST_SERAH_TERIMA),
    ...daftarBidang().filter(b=>!CEKLIST_SERAH_TERIMA[b])];
  return `<div class="kartu"><h2>✅ Ceklist Serah Terima</h2>
  <p class="redup">Cek mutu per bidang sebelum serah terima.
  Siap hanya kalau <strong>semua item lolos</strong>.</p>
  ${daftar.length?daftar.map(x=>{const n=nilaiCeklist(x.item);
    return `<div class="kartu-orang">
    <div class="nama-orang">${esc(labelBidang(x.bidang))}${x.ruangan?` — ${esc(x.ruangan)}`:""}
    ${n.siap?'<span class="badge">✅ SIAP serah terima</span>'
      :'<span class="badge">⏳ belum siap</span>'}</div>
    <div class="besar">${fmtTanggalID(x.tanggal)} ·
    lolos ${n.lolos.length} · gagal ${n.gagal.length} ·
    belum dicek ${n.belumDicek.length} dari ${x.item.length} item
    ${x.catatan?`<br>${esc(x.catatan)}`:""}</div>
    ${x.item.map(i=>`<div class="riwayat-kartu"><div>
      ${i.hasil==="lolos"?"✅":i.hasil==="gagal"?"❌":"⬜"}
      <strong>${esc(i.cek)}</strong> — ${i.hasil==="belum"?"belum dicek":i.hasil}</div>
      ${internal()?`<div class="baris-tombol">
       <button class="sekunder" onclick="aturHasilCeklistUI('${x.id}','${i.id}','lolos')">✅ Lolos</button>
       <button class="sekunder" onclick="aturHasilCeklistUI('${x.id}','${i.id}','gagal')">❌ Gagal</button>
       <button class="sekunder" onclick="aturHasilCeklistUI('${x.id}','${i.id}','belum')">⬜ Belum</button>
       <button class="bahaya" onclick="hapusItemCeklistUI('${x.id}','${i.id}')">🗑 Item</button>
      </div>`:""}</div>`).join("")}
    ${internal()?`<label>Tambah item cek sendiri</label>
     <input id="ckItemBaru-${x.id}" placeholder="mis. sudut tidak tajam">
     <button class="tombol-besar sekunder" onclick="tambahItemCeklistUI('${x.id}')">➕ Tambah item cek</button>`:""}
    <div class="baris-tombol">
     <button class="sekunder" onclick="cetakLaporan('ceklist','${x.id}')">🖨 Cetak ceklist</button>
     <button class="sekunder" onclick="kirimWACeklist('${x.id}')">📲 WhatsApp</button>
     ${internal()?`<button class="sekunder" onclick="window._editCeklist='${x.id}';render();gulirKe('formCeklist')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusCeklistUI('${x.id}')">🗑 Hapus</button>`:""}
    </div></div>`;}).join("")
   :'<p class="besar">Belum ada ceklist serah terima.</p>'}
  ${internal()?`<details class="lipat" id="formCeklist" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah ceklist":"➕ Buat ceklist serah terima"}</summary>
   <label>Bidang pekerjaan</label><select id="ckBidang" ${edit?"disabled":""}>
    ${bidangPilihan.map(b=>`<option value="${esc(b)}" ${(edit?.bidang||"keramik")===b?"selected":""}>${esc(labelBidang(b))}${CEKLIST_SERAH_TERIMA[b]?" (ada template cek)":" (item cek isi sendiri)"}</option>`).join("")}</select>
   ${edit?'<p class="redup">Bidang tidak diubah supaya hasil cek tidak hilang. Buat ceklist baru kalau bidangnya beda.</p>':""}
   <label>Ruangan / area</label>
   <input id="ckRuangan" value="${esc(edit?.ruangan||"")}" placeholder="mis. kamar mandi lantai 1">
   <label>Tanggal cek</label>
   <input id="ckTanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Catatan (boleh kosong)</label>
   <input id="ckCatatan" value="${esc(edit?.catatan||"")}">
   <div class="baris-tombol"><button onclick="simpanCeklistUI()">${edit?"Simpan perubahan":"➕ Buat ceklist"}</button>
   ${edit?'<button class="sekunder" onclick="window._editCeklist=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanCeklistUI=()=>{
  const data={ruangan:$("#ckRuangan").value,
    tanggal:$("#ckTanggal").value,catatan:$("#ckCatatan").value};
  if(window._editCeklist)editCeklistSerahTerima(window._editCeklist,data);
  else tambahCeklistSerahTerima({bidang:$("#ckBidang").value,...data});
  window._editCeklist=null;toast("Ceklist serah terima tersimpan");render();};
window.aturHasilCeklistUI=(id,itemId,hasil)=>{
  const x=aturHasilItemCeklist(id,itemId,hasil);
  if(x)toast(nilaiCeklist(x.item).siap
    ?"Semua lolos — SIAP serah terima 🎉":"Hasil cek tersimpan");
  render();};
window.tambahItemCeklistUI=id=>{try{
  const cek=document.getElementById("ckItemBaru-"+id)?.value||"";
  if(!tambahItemCeklist(id,cek))return toast("Isi item ceknya dulu");
  toast("Item cek ditambah");render();}catch(e){toast(e.message);}};
window.hapusItemCeklistUI=(id,itemId)=>{
  if(!confirm("Hapus item cek ini?"))return;
  hapusItemCeklist(id,itemId);toast("Item cek dihapus");render();};
window.hapusCeklistUI=id=>{if(!confirm("Hapus ceklist ini?"))return;
  hapusCeklistSerahTerima(id);toast("Ceklist dihapus");render();};
window.kirimWACeklist=id=>{const x=(S.ceklistSerahTerima||[])
    .find(v=>v.id===id);if(!x)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksCeklistWA(x,proyek()?.nama)),"_blank");};
function vCatatanK3(){const p=proyek();
  if(!p||peran()==="tukang")return "";
  const daftar=(S.catatanK3||[]).filter(x=>x.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal).localeCompare(String(a.tanggal)));
  const edit=daftar.find(x=>x.id===window._editK3);
  return `<div class="kartu"><h2>⛑️ Catatan K3 / Kecelakaan</h2>
  <p class="redup">Kejadian, korban, tindakan, dan status BPJS.
  Owner bisa lihat, mandor/kontraktor yang mengubah.</p>
  ${daftar.length?daftar.map(x=>`<div class="kartu-orang">
    <div class="nama-orang">${fmtTanggalID(x.tanggal)} — ${esc(x.kejadian)}</div>
    <div class="besar">${x.korban?`Korban: ${esc(x.korban)}<br>`:""}
    ${x.tindakan?`Tindakan: ${esc(x.tindakan)}<br>`:""}
    BPJS: <strong>${x.bpjsTerdaftar===true?"terdaftar"
      :x.bpjsTerdaftar===false?"belum terdaftar":"belum diketahui"}</strong>
    ${peringatanK3(x)?`<br><span class="merah"><strong>${esc(peringatanK3(x))}</strong></span>`:""}</div>
    <div class="baris-tombol">
     <button class="sekunder" onclick="kirimWAK3('${x.id}')">📲 WhatsApp</button>
     ${internal()?`<button class="sekunder" onclick="window._editK3='${x.id}';render();gulirKe('formK3')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusK3UI('${x.id}')">🗑 Hapus</button>`:""}
    </div></div>`).join("")
   :'<p class="besar">Belum ada catatan K3. Semoga tetap aman 🙏</p>'}
  ${internal()?`<details class="lipat" id="formK3" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah catatan K3":"➕ Catat kejadian K3"}</summary>
   <label>Tanggal kejadian</label>
   <input id="k3Tanggal" type="date" value="${edit?.tanggal||hariIni()}">
   <label>Kejadian</label>
   <input id="k3Kejadian" value="${esc(edit?.kejadian||"")}" placeholder="mis. terjatuh dari tangga">
   <label>Korban (boleh kosong kalau tidak ada)</label>
   <input id="k3Korban" value="${esc(edit?.korban||"")}">
   <label>Tindakan</label>
   <input id="k3Tindakan" value="${esc(edit?.tindakan||"")}" placeholder="mis. dibawa ke klinik">
   <label>Korban terdaftar BPJS Jakon?</label><select id="k3Bpjs">
    <option value="" ${edit?.bpjsTerdaftar==null?"selected":""}>Belum diketahui</option>
    <option value="ya" ${edit?.bpjsTerdaftar===true?"selected":""}>Ya, terdaftar</option>
    <option value="belum" ${edit?.bpjsTerdaftar===false?"selected":""}>Belum terdaftar</option>
   </select>
   <div class="baris-tombol"><button onclick="simpanK3UI()">${edit?"Simpan perubahan":"➕ Simpan catatan K3"}</button>
   ${edit?'<button class="sekunder" onclick="window._editK3=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanK3UI=()=>{try{
  const bpjs=$("#k3Bpjs").value;
  const data={tanggal:$("#k3Tanggal").value,
    kejadian:$("#k3Kejadian").value,korban:$("#k3Korban").value,
    tindakan:$("#k3Tindakan").value,
    bpjsTerdaftar:bpjs==="ya"?true:bpjs==="belum"?false:null};
  const x=window._editK3?editCatatanK3(window._editK3,data)
    :tambahCatatanK3(data);
  window._editK3=null;
  toast(peringatanK3(x)||"Catatan K3 tersimpan");render();
 }catch(e){toast(e.message);}};
window.hapusK3UI=id=>{if(!confirm("Hapus catatan K3 ini?"))return;
  hapusCatatanK3(id);toast("Catatan K3 dihapus");render();};
window.kirimWAK3=id=>{const x=(S.catatanK3||[]).find(v=>v.id===id);
  if(!x)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksK3WA(x,proyek()?.nama)),"_blank");};
function vAlat(){const p=proyek();if(!p)return "";
  const daftar=(S.alat||[]).slice()
    .sort((a,b)=>a.nama.localeCompare(b.nama));
  const edit=daftar.find(x=>x.id===window._editAlat);
  return `<div class="kartu"><h2>🛠️ Daftar Alat</h2>
  <p class="redup">Alat siapa, sedang di proyek mana, kondisinya bagaimana.</p>
  ${daftar.length?daftar.map(x=>`<div class="riwayat-kartu">
    <div><strong>${esc(x.nama)}</strong>${x.pemilik?` · punya ${esc(x.pemilik)}`:""}<br>
     Di: ${esc(S.proyek.find(pr=>pr.id===x.proyekId)?.nama||x.lokasi||"-")}
     ${x.lokasi&&x.proyekId?` (${esc(x.lokasi)})`:""} · kondisi: <strong>${esc(x.kondisi)}</strong></div>
    ${internal()?`<div class="baris-tombol">
     <button class="sekunder" onclick="window._editAlat='${x.id}';render();gulirKe('formAlat')">✏️ Ubah</button>
     <button class="bahaya" onclick="hapusAlatUI('${x.id}')">🗑 Hapus</button></div>`:""}
   </div>`).join(""):'<p class="besar">Belum ada alat dicatat.</p>'}
  ${internal()?`<details class="lipat" id="formAlat" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah alat":"➕ Tambah alat"}</summary>
   <label>Nama alat</label><input id="alNama" value="${esc(edit?.nama||"")}" placeholder="mis. Bor impact, molen, tangga">
   <label>Pemilik</label><input id="alPemilik" value="${esc(edit?.pemilik||"")}" placeholder="mis. mandor / sewa">
   <label>Sedang di proyek</label><select id="alProyek">
    <option value="" ${edit&&!edit.proyekId?"selected":""}>— gudang / belum di proyek —</option>
    ${proyekTerdaftar().map(x=>`<option value="${x.id}" ${(edit?.proyekId||p.id)===x.id?"selected":""}>${esc(x.nama)}</option>`).join("")}</select>
   <label>Lokasi persis (boleh kosong)</label><input id="alLokasi" value="${esc(edit?.lokasi||"")}" placeholder="mis. gudang belakang">
   <label>Kondisi</label><select id="alKondisi">
    ${KONDISI_ALAT.map(k=>`<option value="${k}" ${edit?.kondisi===k?"selected":""}>${k}</option>`).join("")}</select>
   <div class="baris-tombol"><button onclick="simpanAlatUI()">${edit?"Simpan perubahan":"➕ Simpan alat"}</button>
   ${edit?'<button class="sekunder" onclick="window._editAlat=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}</div>`;}
window.simpanAlatUI=()=>{const data={nama:$("#alNama").value,
    pemilik:$("#alPemilik").value,proyekId:$("#alProyek").value,
    lokasi:$("#alLokasi").value,kondisi:$("#alKondisi").value};
  const hasil=window._editAlat?editAlat(window._editAlat,data):tambahAlat(data);
  if(!hasil)return toast("Isi nama alat dulu");
  window._editAlat=null;toast("Alat tersimpan");render();};
window.hapusAlatUI=id=>{const x=(S.alat||[]).find(v=>v.id===id);if(!x)return;
  if(!confirm(`Hapus alat "${x.nama}" dari daftar?`))return;
  hapusAlat(id);toast("Alat dihapus");render();};
function vBetonMixer(){if(peran()==="owner")return "";
  return `<div class="kartu"><h2>🚛 Beton Truk Mixer</h2>
  <p class="redup">Hitung volume cor, jumlah truk, dan biayanya. Harga beton
  dan pompa <strong>ASUMSI bisa diubah</strong>, cek batching plant daerahmu.</p>
  <label>Panjang elemen cor (m)</label><input id="bmPanjang" type="number" step="any" placeholder="mis. 10">
  <label>Lebar elemen cor (m)</label><input id="bmLebar" type="number" step="any" placeholder="mis. 5">
  <label>Tebal cor (m)</label><input id="bmTebal" type="number" step="any" placeholder="mis. 0,12">
  <label>Jumlah elemen sama</label><input id="bmJumlah" type="number" value="1" min="1">
  <label>Atau volume langsung (m³, mengalahkan ukuran di atas)</label>
  <input id="bmVolume" type="number" step="any" placeholder="boleh kosong">
  <label>Waste / cadangan (%)</label><input id="bmWaste" type="number" step="any" value="5">
  <label>Kapasitas 1 truk (m³)</label><input id="bmKapasitas" type="number" step="any" value="7">
  <label>Harga beton per m³ (Rp, ASUMSI)</label>
  <input id="bmHarga" type="number" value="${harga("beton_mixer_m3")}">
  <label class="cek"><input id="bmPompa" type="checkbox"> Pakai pompa beton</label>
  <label>Biaya pompa (Rp, ASUMSI)</label>
  <input id="bmBiayaPompa" type="number" value="${harga("pompa_beton")}">
  <button class="tombol-besar" onclick="hitungBetonMixerUI()">Hitung truk mixer</button>
  <div id="bmHasil">${window._betonMixer?`<p class="besar">Volume elemen ${window._betonMixer.volumeElemen} m³
   + waste ${window._betonMixer.wastePct}% = pesan <strong>${window._betonMixer.volumePesan} m³</strong><br>
   Truk ${window._betonMixer.kapasitasTruk} m³: <strong>${window._betonMixer.jumlahTruk} truk</strong>
   (truk terakhir ${window._betonMixer.isiTrukTerakhir} m³)<br>
   Beton ${rp(window._betonMixer.biayaBeton)}${window._betonMixer.pakaiPompa
     ?` + pompa ${rp(window._betonMixer.biayaPompa)}`:""}<br>
   <strong>Total: ${rp(window._betonMixer.total)}</strong></p>`:""}</div>
  <button class="kecil sekunder" onclick="kirimWABetonMixer()">📲 Kirim via WhatsApp</button>
  </div>`;}
window.hitungBetonMixerUI=()=>{const h=hitungBetonMixer({
    panjang:+$("#bmPanjang").value||0,lebar:+$("#bmLebar").value||0,
    tebal:parseFloat(String($("#bmTebal").value).replace(",","."))||0,
    jumlahElemen:+$("#bmJumlah").value||1,
    volumeLangsung:+$("#bmVolume").value||0,
    wastePct:+$("#bmWaste").value||0,
    kapasitasTruk:+$("#bmKapasitas").value||7,
    hargaPerM3:+$("#bmHarga").value||0,
    pakaiPompa:$("#bmPompa").checked,
    biayaPompa:+$("#bmBiayaPompa").value||0});
  if(h.volumePesan<=0)return toast("Isi ukuran elemen atau volume cor dulu");
  window._betonMixer=h;
  S.harga.beton_mixer_m3=h.hargaPerM3;
  if(h.pakaiPompa)S.harga.pompa_beton=h.biayaPompa;
  simpan();render();};
window.kirimWABetonMixer=()=>{if(!window._betonMixer)
    return toast("Hitung dulu beton mixernya");
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksBetonMixerWA(window._betonMixer,proyek()?.nama)),"_blank");};
function vTemplatePenawaran(){
  const daftar=S.templatePenawaran||[];
  const edit=daftar.find(x=>x.id===window._editTemplate);
  return `<h3>⚡ Template penawaran sekali ketuk</h3>
  <p class="redup">Ketuk template, penawaran cepat di bawah langsung terisi.
  Harga template contoh ASUMSI, ubah sesuai hargamu.</p>
  <div class="menu-besar">${daftar.map(t=>
   `<button onclick="terapkanTemplateUI('${t.id}')">⚡<span>${esc(t.nama)}<br>${rp(t.harga)}/${esc(t.satuan)}</span></button>`).join("")}</div>
  <details class="lipat" id="formTemplate" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah template":"➕ Tambah / ubah template"}</summary>
   ${daftar.map(t=>`<div class="riwayat-kartu"><div><strong>${esc(t.nama)}</strong><br>
     ${esc(t.pekerjaan)} · ${t.panjang} x ${t.lebar} ${esc(t.satuan)} · ${rp(t.harga)}/${esc(t.satuan)}
     ${t.catatan?`<br>${esc(t.catatan)}`:""}</div>
     <div class="baris-tombol">
      <button class="sekunder" onclick="window._editTemplate='${t.id}';render();gulirKe('formTemplate')">✏️ Ubah</button>
      <button class="bahaya" onclick="hapusTemplateUI('${t.id}')">🗑 Hapus</button>
     </div></div>`).join("")}
   <label>Nama template</label><input id="tpNama" value="${esc(edit?.nama||"")}" placeholder="mis. Plafon PVC kamar">
   <label>Pekerjaan</label><input id="tpPekerjaan" value="${esc(edit?.pekerjaan||"")}">
   <label>Bidang</label><select id="tpBidang">
    ${daftarBidang().map(b=>`<option value="${b}" ${edit?.bidang===b?"selected":""}>${esc(labelBidang(b))}</option>`).join("")}</select>
   <label>Satuan</label><input id="tpSatuan" value="${esc(edit?.satuan||"m²")}">
   <label>Harga per satuan (Rp)</label><input id="tpHarga" type="number" value="${edit?.harga??""}">
   <label>Panjang / jumlah contoh</label><input id="tpPanjang" type="number" step="any" value="${edit?.panjang??""}">
   <label>Lebar contoh (per titik isi 1)</label><input id="tpLebar" type="number" step="any" value="${edit?.lebar??1}">
   <label>Catatan</label><input id="tpCatatan" value="${esc(edit?.catatan||"")}">
   <div class="baris-tombol"><button onclick="simpanTemplateUI()">${edit?"Simpan perubahan template":"➕ Tambah template"}</button>
   ${edit?'<button class="sekunder" onclick="window._editTemplate=null;render()">Batal ubah</button>':""}</div>
  </details>`;}
window.terapkanTemplateUI=id=>{const hasil=terapkanTemplatePenawaran(id);
  if(!hasil)return toast("Template tidak ditemukan");
  toast(`Template "${hasil.nama}" terisi, cek ukuran lalu hitung`);
  render();gulirKe("pwJasa");};
window.simpanTemplateUI=()=>{const data={nama:$("#tpNama").value,
    pekerjaan:$("#tpPekerjaan").value,bidang:$("#tpBidang").value,
    satuan:$("#tpSatuan").value,harga:+$("#tpHarga").value||0,
    panjang:+$("#tpPanjang").value||0,lebar:+$("#tpLebar").value||0,
    catatan:$("#tpCatatan").value};
  const hasil=window._editTemplate
    ?editTemplatePenawaran(window._editTemplate,data)
    :tambahTemplatePenawaran(data);
  if(!hasil)return toast("Isi nama template dan pekerjaannya dulu");
  window._editTemplate=null;toast("Template penawaran tersimpan");render();};
window.hapusTemplateUI=id=>{const t=(S.templatePenawaran||[]).find(x=>x.id===id);
  if(!t||!confirm(`Hapus template "${t.nama}"?`))return;
  hapusTemplatePenawaran(id);toast("Template dihapus");render();};
function vTampilanPanduan(){const t=pengaturanTampilan();
  return `<div class="kartu"><h2>🌗 Tampilan & Panduan</h2>
  <h3>Mode gelap dan ukuran huruf</h3>
  <p class="besar">Pilihan tersimpan di HP ini.</p>
  <div class="chip-baris">
   <button class="chip ${t.tema==="terang"?"aktif":""}" onclick="aturTampilanUI({tema:'terang'})">☀️ Terang</button>
   <button class="chip ${t.tema==="gelap"?"aktif":""}" onclick="aturTampilanUI({tema:'gelap'})">🌙 Gelap</button>
  </div>
  <div class="chip-baris">
   <button class="chip ${t.huruf==="biasa"?"aktif":""}" onclick="aturTampilanUI({huruf:'biasa'})">Huruf biasa</button>
   <button class="chip ${t.huruf==="besar"?"aktif":""}" onclick="aturTampilanUI({huruf:'besar'})">Huruf besar</button>
   <button class="chip ${t.huruf==="sangat-besar"?"aktif":""}" onclick="aturTampilanUI({huruf:'sangat-besar'})">Huruf sangat besar</button>
  </div>
  <h3>📖 Panduan pakai</h3>
  ${PANDUAN_PAKAI.map(([judul,isi])=>`<details class="lipat">
    <summary>${esc(judul)}</summary><p class="besar">${esc(isi)}</p></details>`).join("")}
  </div>`;}
window.aturTampilanUI=ubah=>{aturTampilan(ubah);
  toast("Tampilan tersimpan");render();};


/* ---------- tampilan batch1 ---------- */
function vPenawaranCepat(){if(peran()==="owner")return "";
  const sk=S.skemaTermin;
  return `<div class="kartu"><h2>Penawaran Cepat ke Klien (WhatsApp)</h2>
  <p class="redup">Pilih pekerjaan, isi ukuran, total langsung keluar.
  Daftar harga sekali isi — ubah sesuai hargamu di lipatan bawah.</p>
  ${vTemplatePenawaran()}
  <label>Pekerjaan</label><select id="pwJasa" onchange="gantiJasaPenawaran()">
   ${S.hargaJasa.map(j=>`<option value="${j.id}" ${window._pwTemplate?.jasaId===j.id?"selected":""}>${esc(j.nama)} — ${rp(j.harga)}/${esc(j.satuan)}</option>`).join("")}</select>
  <label>Harga per satuan (Rp, boleh diubah)</label><input id="pwHarga" type="number" value="${window._pwTemplate?.harga??S.hargaJasa[0]?.harga??0}">
  <label>Panjang (m)</label><input id="pwPanjang" type="number" step="any" placeholder="mis. 8" value="${window._pwTemplate?.panjang??""}">
  <label>Lebar (m)</label><input id="pwLebar" type="number" step="any" placeholder="mis. 5" value="${window._pwTemplate?.lebar??""}">
  <p class="redup">Untuk pekerjaan per titik: panjang = jumlah titik, lebar isi 1.</p>
  <details class="lipat"><summary>Skema pembayaran bertahap (%)</summary>
   <label>DP / uang muka (%)</label><input id="pwDp" type="number" value="${sk.dp}">
   <label>Termin 2 (%)</label><input id="pwT2" type="number" value="${sk.termin2}">
   <label>Termin 3 (%)</label><input id="pwT3" type="number" value="${sk.termin3}">
   <label>Termin 4 (%)</label><input id="pwT4" type="number" value="${sk.termin4}">
   <label>Retensi ditahan (%)</label><input id="pwRetensi" type="number" value="${sk.retensi}">
   <label>Penawaran berlaku (hari)</label><input id="pwBerlaku" type="number" value="${sk.berlakuHari}">
   <p class="redup">Bawaan DP 30 / 25 / 25 / 15 / retensi 5, berlaku 14 hari. Total persen harus 100%.</p>
  </details>
  <button class="tombol-besar" onclick="hitungPenawaranUI()">Hitung total penawaran</button>
  <div id="pwHasil"></div>
  <button class="tombol-besar" onclick="kirimWAPenawaran()">📲 Kirim penawaran via WhatsApp</button>
  <details class="lipat"><summary>Ubah daftar harga jasa</summary>
   ${S.hargaJasa.map(j=>`<div class="kartu-orang">
    <label>Nama pekerjaan</label><input data-jasa-nama="${j.id}" value="${esc(j.nama)}">
    <label>Satuan</label><input data-jasa-satuan="${j.id}" value="${esc(j.satuan)}">
    <label>Harga (Rp per satuan)</label><input data-jasa-harga="${j.id}" type="number" value="${j.harga}">
    <div class="baris-tombol"><button class="sekunder" onclick="simpanHargaJasa()">✏️ Simpan perubahan</button>
    <button class="bahaya" onclick="hapusHargaJasa('${j.id}')">🗑 Hapus pekerjaan</button></div></div>`).join("")}
   <button class="kecil" onclick="simpanHargaJasa()">Simpan daftar harga</button>
   <label>Pekerjaan baru</label><input id="pwNamaBaru" placeholder="mis. Pasang wallpaper">
   <label>Satuan</label><select id="pwSatuanBaru"><option>m²</option><option>m</option><option>titik</option><option>unit</option></select>
   <label>Harga (Rp)</label><input id="pwHargaBaru" type="number">
   <button class="kecil sekunder" onclick="tambahHargaJasa()">Tambah pekerjaan</button>
  </details></div>`;}
function bacaPenawaranUI(){
  const jasa=S.hargaJasa.find(j=>j.id===$("#pwJasa").value)||S.hargaJasa[0];
  const skema={dp:+$("#pwDp").value||0,termin2:+$("#pwT2").value||0,
    termin3:+$("#pwT3").value||0,termin4:+$("#pwT4").value||0,
    retensi:+$("#pwRetensi").value||0,berlakuHari:+$("#pwBerlaku").value||14};
  S.skemaTermin=skema;
  if(jasa)jasa.harga=+$("#pwHarga").value||0;
  simpan();
  return hitungPenawaran({nama:jasa?.nama||"Pekerjaan",satuan:jasa?.satuan,
    harga:+$("#pwHarga").value||0,panjang:+$("#pwPanjang").value||0,
    lebar:+$("#pwLebar").value||0,skema});}
window.gantiJasaPenawaran=()=>{const j=S.hargaJasa.find(x=>x.id===$("#pwJasa").value);
  if(j)$("#pwHarga").value=j.harga;};
window.hitungPenawaranUI=()=>{const h=bacaPenawaranUI();window._penawaran=h;
  $("#pwHasil").innerHTML=`<p class="besar">${esc(h.nama)}: ${h.volume} ${esc(h.satuan)} × ${rp(h.harga)}<br>
   <strong>Total: ${rp(h.total)}</strong></p>
   ${tabel(["Tahap bayar","Persen","Jumlah"],h.termin.map(t=>
     `<tr><td>${esc(t.nama)}</td><td>${t.persen}%</td><td class="kanan">${rp(t.jumlah)}</td></tr>`).join(""))}
   ${h.skemaValid?"":`<p class="peringatan">⚠️ Total persen ${h.totalPersen}%, harus 100%. Betulkan di skema pembayaran.</p>`}`;};
window.kirimWAPenawaran=()=>{const h=bacaPenawaranUI();window._penawaran=h;
  if(!h.skemaValid)return toast("Total persen termin harus 100% dulu");
  if(h.total<=0)return toast("Isi ukuran dan harga dulu");
  const p=proyek();
  window.open("https://wa.me/?text="+encodeURIComponent(
    teksPenawaran(h,p?.nama,p?.klien)),"_blank");};
window.simpanHargaJasa=()=>{S.hargaJasa.forEach(j=>{
    const nama=document.querySelector(`[data-jasa-nama="${j.id}"]`);
    const satuan=document.querySelector(`[data-jasa-satuan="${j.id}"]`);
    const harga=document.querySelector(`[data-jasa-harga="${j.id}"]`);
    editHargaJasa(j.id,{nama:nama?.value,satuan:satuan?.value,
      harga:harga?+harga.value||0:j.harga});});
  simpan();toast("Daftar harga jasa tersimpan");render();};
window.tambahHargaJasa=()=>{const j=tambahHargaJasaBaru({nama:$("#pwNamaBaru").value,
   satuan:$("#pwSatuanBaru").value,harga:+$("#pwHargaBaru").value||0});
  if(!j)return toast("Isi nama pekerjaan dulu");
  toast("Pekerjaan ditambah");render();};
window.hapusHargaJasa=id=>{const j=S.hargaJasa.find(x=>x.id===id);if(!j)return;
  if(!confirm(`Hapus "${j.nama}" dari daftar harga jasa?`))return;
  hapusHargaJasaBaru(id);toast("Pekerjaan dihapus dari daftar");render();};

function vEstimasiCepat(){if(peran()==="owner")return "";
  const e=S.estimasiCepat;
  return `<div class="kartu"><h2>Estimasi Cepat Tanpa Gambar</h2>
  <p class="redup">Buat jawab klien yang baru tanya-tanya: luas, lantai, dan
  spesifikasi saja. Harga dasar per m² di bawah <strong>asumsi kasar</strong>,
  bukan harga AHSP resmi — ubah sesuai daerah dan pengalamanmu.</p>
  <label>Luas bangunan per lantai (m²)</label><input id="esLuas" type="number" step="any" placeholder="mis. 100">
  <label>Jumlah lantai</label><input id="esLantai" type="number" value="1">
  <label>Spesifikasi</label><select id="esSpek" onchange="gantiSpekEstimasi()">
   ${Object.keys(LABEL_SPESIFIKASI).map(k=>`<option value="${k}" ${k==="menengah"?"selected":""}>${LABEL_SPESIFIKASI[k]}</option>`).join("")}</select>
  <label>Harga dasar per m² (Rp, asumsi — boleh diubah)</label><input id="esHarga" type="number" value="${e.menengah}">
  <label>Faktor wilayah / IKK (Jabodetabek = 1,00)</label><input id="esIkk" type="number" step="0.01" value="${e.ikk}">
  <label>Budget klien kalau sudah disebut (Rp, boleh kosong)</label><input id="esBudget" type="number" placeholder="mis. 900000000">
  <button class="tombol-besar" onclick="hitungEstimasiUI()">Hitung estimasi</button>
  <div id="esHasil"></div></div>`;}
window.gantiSpekEstimasi=()=>{$("#esHarga").value=S.estimasiCepat[$("#esSpek").value]||0;};
window.hitungEstimasiUI=()=>{const spek=$("#esSpek").value;
  const h=hitungEstimasiCepat({luas:+$("#esLuas").value||0,
    lantai:+$("#esLantai").value||1,spesifikasi:spek,
    hargaDasar:+$("#esHarga").value||0,ikk:+$("#esIkk").value||1,
    budgetKlien:+$("#esBudget").value||0});
  S.estimasiCepat[spek]=h.hargaDasar;S.estimasiCepat.ikk=h.ikk;simpan();
  window._estimasi=h;
  $("#esHasil").innerHTML=`<p class="besar">Luas total ${h.luasTotal} m² · ${LABEL_SPESIFIKASI[h.spesifikasi]} ·
   ${rp(h.hargaPerM2)}/m² (sudah faktor wilayah ${String(h.ikk).replace(".",",")})</p>
   <div class="grid">
    <div class="kartu"><div class="label">Skenario minimum</div><div class="angka">${rp(h.minimum)}</div></div>
    <div class="kartu"><div class="label">Skenario aman</div><div class="angka">${rp(h.aman)}</div></div>
    <div class="kartu"><div class="label">Skenario ideal</div><div class="angka">${rp(h.ideal)}</div></div>
   </div>
   ${h.budgetKlien?h.realistis
     ?`<p class="besar hijau">Budget klien ${rp(h.budgetKlien)} masih masuk akal dibanding skenario minimum.</p>`
     :`<p class="peringatan besar">⚠️ Budget klien ${rp(h.budgetKlien)} TIDAK REALISTIS — di bawah skenario minimum,
       kurang ${rp(h.kekurangan)}. Sampaikan baik-baik sebelum janji apa pun.</p>`:""}
   <p class="redup">Angka kasar buat bahan obrolan awal, bukan RAB. RAB beneran tetap dari denah + kalkulator per keahlian.</p>`;};

function daftarPunchHTML(filter,filterPenanggung=""){
  const r=ringkasanPunch(proyekAktif,filter,filterPenanggung);
  if(!r.daftar.length)return `<p class="redup">Tidak ada temuan pada saringan ini.</p>`;
  return r.daftar.map(x=>`<div class="kartu-orang">
   <div class="nama-orang">${esc(x.judul)}</div>
   <div class="besar">${x.lantai?esc(x.lantai)+" · ":""}${esc(x.ruangan)} · <span class="badge">${LABEL_KEPARAHAN[x.keparahan]}</span>
   · ${LABEL_STATUS_PUNCH[x.status]} · ${fmtTanggalID(x.tanggal)}</div>
   <div class="besar">Ditugaskan ke: <strong>${esc(namaPenanggungPunch(x))}</strong>${x.penanggungJawabLabel?` (${esc(x.penanggungJawabLabel)})`:""}</div>
   ${internal()?`<label>Tugaskan ke</label><select onchange="tugaskanPunchUI('${x.id}',this.value)">
    <option value="" ${!x.penanggungJawabId?"selected":""}>Belum ditugaskan</option>
    <option value="mandor" ${x.penanggungJawabId==="mandor"?"selected":""}>Mandor</option>
    ${S.pekerja.filter(pekerjaAktif).map(o=>`<option value="${o.id}" ${x.penanggungJawabId===o.id?"selected":""}>${esc(o.nama)} (${esc(labelPekerja(o))})</option>`).join("")}
   </select>`:""}
   ${x.fotoDataUrl?`<img src="${x.fotoDataUrl}" alt="Foto temuan ${esc(x.judul)}" loading="lazy" style="width:100%;border-radius:12px;margin-top:8px">`:""}
   ${internal()?`<div class="chip-baris">${Object.keys(LABEL_STATUS_PUNCH).map(st=>
     `<button class="chip ${x.status===st?"aktif":""}" onclick="setStatusPunch('${x.id}','${st}')">${LABEL_STATUS_PUNCH[st]}</button>`).join("")}</div>
   <button class="kecil sekunder" onclick="hapusPunch('${x.id}')">Hapus temuan</button>`:""}
   </div>`).join("");}
function vPunchList(){const r=ringkasanPunch(proyekAktif);
  const filter=window._filterPunch||"semua";
  const filterPj=window._filterPunchPj||"";
  const namaRuangan=[...new Set(S.ruangan.filter(x=>x.proyekId===proyekAktif).map(x=>x.nama))];
  return `<div class="kartu" id="kartuPunch"><h2>Temuan / Punch-List per Ruangan</h2>
  <p class="besar">Belum selesai: <strong>${r.belumSelesai}</strong> dari ${r.total} temuan
  (terbuka ${r.perStatus.terbuka} · dikerjakan ${r.perStatus.dikerjakan} · selesai ${r.perStatus.selesai})</p>
  ${Object.keys(r.perRuangan).length?`<p class="redup">${Object.entries(r.perRuangan)
    .map(([nama,x])=>`${esc(nama)}: ${x.belumSelesai} belum selesai dari ${x.total}`).join(" · ")}</p>`:""}
  ${Object.keys(r.perPenanggung).length?`<p class="besar">Per penanggung jawab: ${Object.values(r.perPenanggung)
    .map(x=>`${esc(x.nama)}: ${x.belumSelesai} belum selesai (${x.terbuka} terbuka, ${x.selesai} selesai)`).join(" · ")}</p>`:""}
  <label>Saring per penanggung jawab</label>
  <select onchange="window._filterPunchPj=this.value;setFilterPunch(window._filterPunch||'semua')">
   <option value="" ${!filterPj?"selected":""}>Semua penanggung jawab</option>
   <option value="belum" ${filterPj==="belum"?"selected":""}>Belum ditugaskan</option>
   <option value="mandor" ${filterPj==="mandor"?"selected":""}>Mandor</option>
   ${S.pekerja.filter(pekerjaAktif).map(o=>`<option value="${o.id}" ${filterPj===o.id?"selected":""}>${esc(o.nama)}</option>`).join("")}
  </select>
  <div class="chip-baris">${[["semua","Semua"],["terbuka","Terbuka"],
    ["dikerjakan","Dikerjakan"],["selesai","Selesai"]].map(([k,label])=>
    `<button class="chip ${filter===k?"aktif":""}" onclick="setFilterPunch('${k}')">${label}</button>`).join("")}</div>
  <div id="punchDaftar">${daftarPunchHTML(filter,filterPj)}</div>
  ${internal()?`<details class="lipat"><summary>Tambah temuan baru</summary>
   <label>Lantai</label><input id="pcLantai" placeholder="mis. Lantai 1">
   <label>Ruangan</label><input id="pcRuangan" list="pcDaftarRuangan" placeholder="mis. Kamar mandi">
   <label>Tugaskan ke</label><select id="pcPenanggung">
    <option value="">Belum ditugaskan</option><option value="mandor">Mandor</option>
    ${S.pekerja.filter(pekerjaAktif).map(o=>`<option value="${o.id}">${esc(o.nama)} (${esc(labelPekerja(o))})</option>`).join("")}
   </select>
   <datalist id="pcDaftarRuangan">${namaRuangan.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
   <label>Temuannya apa?</label><input id="pcJudul" placeholder="mis. Keramik kopong dekat pintu">
   <label>Seberapa parah?</label><select id="pcKeparahan">
    <option value="ringan">Ringan</option><option value="sedang">Sedang</option>
    <option value="berat">Berat</option></select>
   <label>📷 Foto temuan (boleh kosong)</label>
   <input id="pcFoto" type="file" accept="image/*" capture="environment">
   <button class="tombol-besar" onclick="tambahPunchUI()">Simpan temuan</button>
  </details>`:'<p class="redup">Owner bisa melihat temuan; yang mencatat dan mengubah status adalah mandor.</p>'}
  </div>`;}
window.setFilterPunch=f=>{window._filterPunch=f;
  const el=$("#kartuPunch");if(el)el.outerHTML=vPunchList();else render();};
window.setStatusPunch=(id,status)=>{ubahStatusPunch(id,status);
  toast("Status temuan: "+LABEL_STATUS_PUNCH[status]);render();};
window.tugaskanPunchUI=(id,pj)=>{const item=tugaskanPunch(id,pj);
  toast(item?`Ditugaskan ke ${item.penanggungJawabNama}`:"Temuan tidak ditemukan");render();};
window.hapusPunch=id=>{S.punchList=S.punchList.filter(x=>x.id!==id);
  simpan();toast("Temuan dihapus");render();};
window.tambahPunchUI=async()=>{const judul=$("#pcJudul").value.trim();
  if(!judul)return toast("Isi dulu temuannya apa");
  let foto="";
  const f=$("#pcFoto").files[0];
  if(f){try{foto=await kompresFoto(f);}catch(e){return toast("Foto gagal diproses: "+e.message);}}
  tambahPunchList({ruangan:$("#pcRuangan").value,lantai:$("#pcLantai").value,judul,
    penanggungJawabId:$("#pcPenanggung").value,
    keparahan:$("#pcKeparahan").value},foto);
  toast("Temuan tersimpan");render();};

function kartuLabaProyek(){const l=hitungLabaProyek(proyekAktif);
  return `<div class="kartu"><h2>Laba Proyek (internal, owner tidak lihat)</h2>
  ${tabel(["Pos","Jumlah"],[
   ["Pemasukan ("+l.sumberPemasukan+")",l.pemasukan],
   ["Material (RAP)",-l.material],
   ["Upah gajian sudah dibayar",-l.upahTerbayar],
   ["Upah borong setoran sudah dibayar",-(l.upahBorongTerbayar||0)],
   ["Pengeluaran lain (alat/transport/operasional + kas lain)",-l.pengeluaranLain],
   ["Sisa / laba sementara",l.sisa]].map(([n,v])=>
   `<tr><td>${esc(n)}</td><td class="kanan ${v<0?"merah":""}">${rp(v)}</td></tr>`).join(""))}
  <p class="besar">Budget RAB ${rp(l.budgetRAB)} · sudah keluar ${rp(l.totalKeluar)}
  (${l.persenTerpakai}% budget) · prediksi akhir ${rp(l.prediksiAkhir)}</p>
  ${l.alarm?`<p class="peringatan besar">⚠️ ALARM: prediksi akhir melewati budget RAB sebesar ${rp(-l.selisihBudget)}.
   Cek RAP dan pengeluaran sebelum lanjut belanja.</p>`
   :l.budgetRAB?`<p class="besar hijau">Prediksi akhir masih di dalam budget RAB, sisa ruang ${rp(l.selisihBudget)}.</p>`
   :`<p class="redup">Belum ada RAB, alarm budget belum bisa dihitung.</p>`}
  <p class="redup">Kas keluar kategori umum/material/upah tidak dihitung lagi di sini
  biar tidak dobel dengan RAP dan gajian. Tandai kas sebagai "pengeluaran lain"
  kalau mau masuk hitungan laba.</p></div>`;}



/* ---------- tampilan batch2 ---------- */
function vBorongSetoran(){if(!internal())return "";
  const tanggal=window._borongTanggal||hariIni();
  const rekap=rekapBorongMingguan(proyekAktif,tanggal);
  return `<div class="kartu"><h2>Gaji Borong Setoran</h2>
  <p class="besar">Catat hasil kerja borongan: pilih orang, pekerjaan, jumlah hasil.
  Total keluar sendiri. Rekap Senin–Sabtu, bayar Sabtu.</p>
  <label>Pekerja</label><select id="brPekerja">${S.pekerja.filter(pekerjaAktif)
    .map(o=>`<option value="${o.id}">${esc(o.nama)} (${esc(labelPekerja(o))})</option>`).join("")}</select>
  <label>Pekerjaan borong</label><select id="brTarif">${S.tarifBorong
    .map(t=>`<option value="${t.id}">${esc(t.nama)} — ${rp(t.harga)}/${esc(t.satuan)}</option>`).join("")}</select>
  <label>Jumlah hasil (mis. berapa m²)</label><input id="brJumlah" type="number" step="any" min="0" inputmode="decimal">
  <label>Tanggal setoran</label><input id="brTanggal" type="date" value="${tanggal}"
   onchange="window._borongTanggal=this.value;render()">
  <button class="tombol-besar" onclick="catatSetoranUI()">💾 Catat setoran</button>
  <h3>Rekap borong minggu ini (${fmtTanggalID(rekap.senin)} s/d ${fmtTanggalID(rekap.sabtu)})</h3>
  ${rekap.baris.length?rekap.baris.map(r=>`<div class="kartu-orang">
    <div class="nama-orang">${esc(r.nama)}${r.label?` <span class="badge">${esc(r.label)}</span>`:""}</div>
    <div class="besar">Total borong <strong>${rp(r.total)}</strong> ·
     sudah dibayar ${rp(r.terbayar)} · belum ${rp(r.belumBayar)}</div>
    ${r.setoran.map(x=>`<div class="riwayat-kartu"><div>${fmtTanggalID(x.tanggal)}<br>
      ${esc(x.pekerjaan)} ${fmtHari(x.jumlah)} ${esc(x.satuan)} x ${rp(x.hargaSnapshot)}</div>
      <div class="riwayat-angka"><strong>${rp(x.total)}</strong><br>
      <button class="kecil ${x.terbayar?"sekunder":""}" onclick="tandaiBorongUI('${x.id}',${x.terbayar?"false":"true"})">
       ${x.terbayar?"✅ Sudah dibayar (ketuk = batal)":"Tandai sudah dibayar"}</button>
      <button class="kecil sekunder" onclick="editSetoranUI('${x.id}')">✏️ Ubah jumlah</button>
      <button class="kecil bahaya" onclick="hapusSetoranUI('${x.id}')">🗑 Hapus setoran</button></div></div>`).join("")}
   </div>`).join(""):'<p class="besar">Belum ada setoran borong minggu ini.</p>'}
  <p class="besar"><strong>Total borong minggu ini: ${rp(rekap.total)}</strong></p>
  <button class="kecil sekunder" onclick="kirimWABorong()">Kirim rekap borong via WhatsApp</button>
  <details class="lipat"><summary>💰 Daftar tarif borong (ubah sesuai kesepakatan)</summary>
   <p class="redup">Harga contoh awal adalah asumsi upah jasa saja. Setoran lama tidak berubah kalau tarif diubah.</p>
   ${S.tarifBorong.map(t=>`<div class="kartu-orang">
     <label>Nama pekerjaan</label><input id="tbNama-${t.id}" value="${esc(t.nama)}">
     <label>Satuan</label><input id="tbSatuan-${t.id}" value="${esc(t.satuan)}">
     <label>Harga per satuan (Rp)</label><input id="tbHarga-${t.id}" type="number" min="0" value="${t.harga}">
     <div class="baris-tombol"><button class="sekunder" onclick="simpanTarifBorongUI('${t.id}')">Simpan</button>
     <button class="bahaya" onclick="hapusTarifBorongUI('${t.id}')">🗑 Hapus tarif</button></div></div>`).join("")}
   <label>Pekerjaan baru</label><input id="tbBaruNama" placeholder="mis. Pasang bata">
   <label>Satuan</label><input id="tbBaruSatuan" value="m²">
   <label>Harga per satuan (Rp)</label><input id="tbBaruHarga" type="number" min="0">
   <button onclick="tambahTarifBorongUI()">➕ Tambah tarif borong</button>
  </details></div>`;}
window.catatSetoranUI=()=>{const item=catatSetoranBorong({
    pekerjaId:$("#brPekerja").value,tarifId:$("#brTarif").value,
    jumlah:+$("#brJumlah").value||0,tanggal:$("#brTanggal").value});
  if(!item)return toast("Isi pekerja, pekerjaan, dan jumlah hasil dulu");
  window._borongTanggal=item.tanggal;
  toast(`Setoran ${item.pekerjaNama}: ${rp(item.total)}`);render();};
window.tandaiBorongUI=(id,terbayar)=>{const item=tandaiSetoranTerbayar(id,terbayar);
  toast(item?(terbayar?`Borong ${item.pekerjaNama} ${rp(item.total)} ditandai sudah dibayar`
    :"Tanda bayar dibatalkan"):"Setoran tidak ditemukan");render();};
window.editSetoranUI=id=>{const x=S.setoranBorong.find(v=>v.id===id);if(!x)return;
  const jumlah=prompt(`Jumlah hasil ${x.pekerjaan} (${x.satuan}) untuk ${x.pekerjaNama}:`,x.jumlah);
  if(jumlah==null)return;
  const hasil=editSetoranBorong(id,{jumlah:+String(jumlah).replace(",",".")||0});
  toast(hasil?`Setoran diubah, total ${rp(hasil.total)}`:"Jumlah harus lebih dari 0");render();};
window.hapusSetoranUI=id=>{const x=S.setoranBorong.find(v=>v.id===id);if(!x)return;
  if(!confirm(`Hapus setoran ${x.pekerjaan} ${rp(x.total)} milik ${x.pekerjaNama}?`))return;
  hapusSetoranBorong(id);toast("Setoran borong dihapus");render();};
window.kirimWABorong=()=>{const rekap=rekapBorongMingguan(proyekAktif,
    window._borongTanggal||hariIni());
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksRekapBorongWA(rekap,proyek().nama)),"_blank");};
window.simpanTarifBorongUI=id=>{const t=ubahTarifBorong(id,{
    nama:$("#tbNama-"+id).value,satuan:$("#tbSatuan-"+id).value,
    harga:+$("#tbHarga-"+id).value||0});
  toast(t?`Tarif ${t.nama} tersimpan`:"Tarif tidak ditemukan");render();};
window.hapusTarifBorongUI=id=>{const t=S.tarifBorong.find(x=>x.id===id);
  if(!t||!confirm(`Hapus tarif borong "${t.nama}"? Setoran lama tetap tersimpan.`))return;
  hapusTarifBorong(id);toast("Tarif borong dihapus");render();};
window.tambahTarifBorongUI=()=>{const t=tambahTarifBorong({
    nama:$("#tbBaruNama").value,satuan:$("#tbBaruSatuan").value,
    harga:+$("#tbBaruHarga").value||0});
  if(!t)return toast("Isi nama pekerjaan dan harganya dulu");
  toast(`Tarif ${t.nama} tersimpan`);render();};

function vGPSAbsen(){if(!internal())return "";
  const p=proyek(),tanggal=window._abCepatTanggal||hariIni();
  const hasil=window._gpsHasil;
  return `<div class="kartu"><h2>📍 Absensi GPS Proyek</h2>
  <p class="besar">Cek apakah HP ini sedang di lokasi proyek. Tanpa selfie.
  Lokasi hanya dibaca saat tombol diketuk dan izin diberikan.</p>
  <label>Titik proyek: garis lintang (latitude)</label>
  <input id="gpsLat" type="number" step="any" value="${p?.gpsLat??""}" placeholder="mis. -6,155">
  <label>Titik proyek: garis bujur (longitude)</label>
  <input id="gpsLng" type="number" step="any" value="${p?.gpsLng??""}" placeholder="mis. 106,705">
  <label>Jarak boleh dari titik proyek (meter)</label>
  <input id="gpsRadius" type="number" min="10" step="10" value="${p?.gpsRadius??100}">
  <div class="baris-tombol">
   <button class="sekunder" onclick="simpanTitikGPS()">Simpan titik proyek</button>
   <button class="sekunder" onclick="pakaiLokasiSaya()">Pakai lokasi saya jadi titik proyek</button>
  </div>
  <button class="tombol-besar" onclick="cekLokasiSaya()">📍 Cek lokasi saya (${fmtTanggalID(tanggal)})</button>
  <div id="gpsHasil">${hasil?`<p class="besar ${hasil.dalamRadius?"hijau":"peringatan"}">
    ${hasil.ok?`Jarak dari titik proyek: <strong>${hasil.jarak} meter</strong> (boleh s/d ${hasil.radius} meter) —
     ${hasil.dalamRadius?"✅ DI DALAM area proyek":"⚠️ DI LUAR area proyek"}. Tercatat di ${hasil.ditandai} absen hari itu.`
     :esc(hasil.alasan||"Lokasi belum bisa dicek.")}</p>`:""}</div>
  </div>`;}
function ambilLokasi(berhasil,gagal){
  if(!navigator.geolocation)return gagal("HP/browser ini tidak mendukung GPS.");
  navigator.geolocation.getCurrentPosition(
    pos=>berhasil(pos.coords.latitude,pos.coords.longitude),
    err=>gagal(err.code===1
      ?"Izin lokasi ditolak. Absen tetap bisa dicatat tanpa GPS; izinkan lokasi di pengaturan browser kalau mau cek."
      :"Lokasi gagal dibaca ("+err.message+"). Coba di luar ruangan."),
    {enableHighAccuracy:true,timeout:15000,maximumAge:60000});}
window.simpanTitikGPS=()=>{const p=proyek();if(!p)return;
  p.gpsLat=parseFloat(String($("#gpsLat").value).replace(",","."));
  p.gpsLng=parseFloat(String($("#gpsLng").value).replace(",","."));
  p.gpsRadius=Math.max(10,+$("#gpsRadius").value||100);
  if(isNaN(p.gpsLat)||isNaN(p.gpsLng))return toast("Isi titik proyek dulu, atau ketuk Pakai lokasi saya");
  simpan();toast("Titik proyek tersimpan");render();};
window.pakaiLokasiSaya=()=>ambilLokasi((lat,lng)=>{const p=proyek();if(!p)return;
    p.gpsLat=lat;p.gpsLng=lng;
    p.gpsRadius=Math.max(10,+($("#gpsRadius")?.value)||p.gpsRadius||100);
    simpan();toast("Lokasi ini jadi titik proyek");render();},
  pesan=>toast(pesan));
window.cekLokasiSaya=()=>{const tanggal=window._abCepatTanggal||hariIni();
  ambilLokasi((lat,lng)=>{window._gpsHasil=catatGPSAbsen(proyekAktif,tanggal,lat,lng);
      render();},
    pesan=>{window._gpsHasil={ok:false,alasan:pesan};render();});};

function unduhTeks(namaFile,isi){
  const blob=new Blob(["\ufeff"+isi],{type:"text/csv;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download=namaFile;a.click();URL.revokeObjectURL(a.href);}
window.unduhCSVRAB=()=>{unduhTeks("rab-"+hariIni()+".csv",csvRAB(proyekAktif));
  toast("CSV RAB diunduh — bisa dibuka di Excel");};
window.unduhCSVGajian=()=>{unduhTeks("gajian-"+hariIni()+".csv",csvGajian(proyekAktif));
  toast("CSV gajian diunduh — bisa dibuka di Excel");};
window.cetakLaporan=(jenis,idKontrak)=>{
  let area=document.getElementById("areaCetak");
  if(!area){area=document.createElement("section");area.id="areaCetak";
    document.body.appendChild(area);}
  area.innerHTML=laporanCetakHTML(jenis,idKontrak);
  document.body.classList.add("mode-cetak");
  const bersih=()=>{document.body.classList.remove("mode-cetak");
    removeEventListener("afterprint",bersih);};
  addEventListener("afterprint",bersih);
  window.print();};

function vKurvaS(){const p=proyek();if(!p)return "";
  const k=hitungKurvaS(p.id,{});
  const maks=100;
  const batang=(label,persen,kelas)=>`<div class="kurva-baris">
    <span class="kurva-label">${label}</span>
    <span class="kurva-jalur"><span class="kurva-isi ${kelas}" style="width:${Math.min(100,persen)}%"></span></span>
    <strong>${String(persen).replace(".",",")}%</strong></div>`;
  return `<div class="kartu"><h2>Kurva S Sederhana</h2>
  <p class="besar">Bobot tiap pekerjaan dari RAB. Rencana dibagi rata per minggu;
  isi progres nyata, selisihnya langsung kelihatan.</p>
  ${k.bobot.length?tabel(["Pekerjaan","Total","Bobot"],k.bobot.map(b=>
    `<tr><td>${esc(b.pekerjaan)}</td><td class="kanan">${rp(b.total)}</td>
     <td class="kanan"><strong>${String(b.bobotPct).replace(".",",")}%</strong></td></tr>`).join(""))
   :'<p class="besar">Belum ada item RAB — bobot belum bisa dihitung.</p>'}
  ${internal()?`<label>Durasi proyek (minggu)</label>
   <input id="ksDurasi" type="number" min="1" value="${k.durasiMinggu}">
   <label>Sekarang minggu ke-</label>
   <input id="ksMinggu" type="number" min="0" max="${k.durasiMinggu}" value="${k.mingguKe}">
   <label>Progres nyata selesai (%)</label>
   <input id="ksRealisasi" type="number" min="0" max="100" step="any" value="${k.realisasiPct}">
   <button class="tombol-besar" onclick="simpanKurvaS()">Simpan & hitung Kurva S</button>`:""}
  <p class="besar">Rencana s/d minggu ${k.mingguKe}: <strong>${String(k.rencanaKumulatif).replace(".",",")}%</strong> ·
   nyata: <strong>${String(k.realisasiPct).replace(".",",")}%</strong> ·
   selisih: <strong class="${k.deviasi>=0?"hijau":"merah"}">${k.deviasi>0?"+":""}${String(k.deviasi).replace(".",",")}%</strong>
   (${k.status})</p>
  <h3>Rencana kumulatif per minggu</h3>
  ${k.rencanaPerMinggu.map((v,i)=>batang("Minggu "+(i+1),v,"rencana")).join("")}
  <h3>Progres nyata</h3>
  ${batang("Nyata",k.realisasiPct,"nyata")}
  </div>`;}
window.simpanKurvaS=()=>{const p=proyek();if(!p)return;
  p.durasiMinggu=Math.max(1,Math.round(+$("#ksDurasi").value||8));
  p.mingguKe=Math.min(p.durasiMinggu,Math.max(0,Math.round(+$("#ksMinggu").value||0)));
  p.realisasiPct=Math.min(100,Math.max(0,+$("#ksRealisasi").value||0));
  simpan();toast("Kurva S tersimpan");render();};

/* ---------- tampilan ---------- */
function pilihanProyek(){return `<label>Proyek aktif</label><select id="selProyek">
  ${proyekTerdaftar().map(p=>`<option value="${p.id}" ${p.id===proyekAktif?"selected":""}>${esc(p.nama)}</option>`).join("")}</select>`;}
function ikatPilihanProyek(){const el=$("#selProyek");if(el)el.onchange=()=>{proyekAktif=el.value;render();};}
function tabel(headers,baris){return `<div style="overflow-x:auto"><table><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr>${baris}</table></div>`;}

function vDashboard(){const p=proyek();if(!p)return `<h1>Belum ada proyek</h1>
  <div class="kartu"><h2>Buat proyek pertamamu</h2>
  <p class="redup">Isi nama proyeknya saja dulu, yang lain bisa menyusul.</p>
  ${internal()?"":'<button class="tombol-besar" onclick="jadiMandorBuatProyek()">🏗️ Saya mandor/kontraktor, buat proyek</button>'}
  </div>${formProyek(true)}`;
  const rab=bangunRAB(S.rab.filter(r=>r.proyekId===p.id),p.overheadPct,p.profitPct,p.ppnPct);
  const banding=bandingRABRAP(S.rab.filter(r=>r.proyekId===p.id),S.rap.filter(r=>r.proyekId===p.id));
  const periodeTerakhir=[...S.periode].filter(x=>x.proyekId===p.id).sort((a,b)=>b.mingguMulai.localeCompare(a.mingguMulai))[0];
  const kasSaldo=S.kas.filter(k=>k.proyekId===p.id).reduce((s,k)=>s+(k.jenis==="masuk"?k.jumlah:-k.jumlah),0);
  return `<h1>${esc(p.nama)} ${p.demo?'<span class="badge">DATA DEMO</span>':""}</h1>${pilihanProyek()}
  <div class="baris-tombol">
   ${internal()?`<button onclick="bukaFormProyek()">➕ Tambah proyek baru</button>
   <button class="sekunder" onclick="window._editProyek='${p.id}';window._bukaFormProyek=true;render();gulirKe('formProyek')">✏️ Ubah proyek ini</button>
   <button class="bahaya" onclick="mintaHapusProyek('${p.id}')">🗑 Hapus proyek ini</button>`:""}
   ${p.demo?`<button class="bahaya" onclick="hapusProyekDemo()">🗑 Hapus proyek demo ini</button>`:""}
  </div>
  <div class="kartu"><h2>Mau ngapain? Ketuk tombolnya</h2>
   <div class="menu-besar">
    <button onclick="keView('absen')">📅<span>Absen hari ini</span></button>
    <button onclick="keView('bayar')">💵<span>Gajian & kasbon</span></button>
    ${internal()?`<button onclick="keView('absen','tambahPekerja')">👷<span>Tambah pekerja</span></button>
    <button onclick="bukaFormProyek()">🏗️<span>Tambah proyek</span></button>`
    :`<button onclick="jadiMandorBuatProyek()">🏗️<span>Tambah proyek</span></button>
    <button onclick="keView('lainnya')">☰<span>Menu lainnya</span></button>`}
    <button onclick="keView('kalkulator')">🧮<span>Hitung material</span></button>
    <button onclick="keView('rabrap')">📋<span>RAB / RAP</span></button>
   </div>
  </div>
  ${formProyek()}
  ${vPengingat()}
  <div class="grid">
   <div class="kartu"><div class="label">Nilai kontrak</div><div class="angka">${rp(p.nilaiKontrak)}</div><div class="redup">${esc(p.lokasi||"")} · ${esc(p.klien||"")}</div></div>
   <div class="kartu"><div class="label">Total RAB (ke klien)</div><div class="angka">${rp(rab.total)}</div></div>
   ${internal()?`<div class="kartu"><div class="label">Laba/rugi RAB vs RAP</div><div class="angka ${banding.labaRugi>=0?"hijau":"merah"}">${rp(banding.labaRugi)}</div><div class="redup">RAP riil ${rp(banding.totalRap)}</div></div>
   <div class="kartu"><div class="label">Saldo kas proyek</div><div class="angka">${rp(kasSaldo)}</div></div>`:""}
   ${internal()?`<div class="kartu"><div class="label">Gajian terakhir dihitung</div><div class="angka">${periodeTerakhir?rp(periodeTerakhir.totalKewajiban):"-"}</div>
   <div class="redup">${periodeTerakhir?`minggu ${periodeTerakhir.mingguMulai} · bayar ${periodeTerakhir.tanggalBayar}`:"belum ada"}</div></div>`:""}
   <div class="kartu"><div class="label">Pekerja terdaftar</div><div class="angka">${S.pekerja.filter(pekerjaAktif).length} orang</div></div>
   ${internal()?(()=>{const l=hitungLabaProyek(p.id);return `<div class="kartu"><div class="label">Sisa / laba proyek (internal)</div>
   <div class="angka ${l.sisa>=0?"hijau":"merah"}">${rp(l.sisa)}</div>
   <div class="redup">Masuk ${rp(l.pemasukan)} · keluar ${rp(l.totalKeluar)}${l.alarm?' · <span class="merah">⚠️ prediksi akhir melewati budget RAB</span>':""}</div></div>`;})():""}
   <div class="kartu"><div class="label">Temuan belum selesai (punch-list)</div><div class="angka">${ringkasanPunch(p.id).belumSelesai} temuan</div>
   <div class="redup">Lihat & catat di menu Lainnya</div></div>
  </div>
  <h2>Progres terakhir</h2>${S.progres.filter(x=>x.proyekId===p.id).slice(-5).reverse()
    .map(x=>`<div class="kartu"><strong>${esc(x.item)}</strong> — ${x.persen}%<div class="redup">${x.tanggal} · ${esc(x.cuaca||"")} ${esc(x.kendala||"")}</div></div>`).join("")||'<p class="redup">Belum ada progres.</p>'}
  `;}
function formProyek(paksa){if(!internal())return "";
  if(!paksa&&!window._bukaFormProyek&&!window._editProyek)return "";
  const edit=S.proyek.find(x=>x.id===window._editProyek&&!x.terhapus);
  return `<div class="kartu" id="formProyek"><h2>${edit?"Ubah proyek":"➕ Tambah proyek"}</h2>
  <label>Nama proyek</label><input id="fpNama" value="${esc(edit?.nama||"")}" placeholder="mis. Renovasi dapur Bu Ani">
  <label>Klien</label><input id="fpKlien" value="${esc(edit?.klien||"")}">
  <label>Lokasi</label><input id="fpLokasi" value="${esc(edit?.lokasi||"")}">
  <label>Nilai kontrak (Rp)</label><input id="fpNilai" type="number" inputmode="numeric" value="${edit?.nilaiKontrak||""}">
  <div class="baris-tombol"><button onclick="tambahProyek()">${edit?"Simpan perubahan proyek":"Simpan proyek baru"}</button>
  <button class="sekunder" onclick="window._editProyek=null;window._bukaFormProyek=false;render()">Batal</button></div>
  ${proyekTerdaftar().length?`<h3>Semua proyek</h3>${proyekTerdaftar().map(x=>`
   <div class="riwayat-kartu"><div><div class="nama-orang">${esc(x.nama)}</div>
   <div class="redup">${esc(x.klien||"-")} · ${esc(x.lokasi||"-")} · ${rp(x.nilaiKontrak)}</div></div>
   <div class="baris-tombol">
    <button class="sekunder" onclick="proyekAktif='${x.id}';render()">Buka</button>
    <button class="sekunder" onclick="window._editProyek='${x.id}';window._bukaFormProyek=true;render();gulirKe('formProyek')">✏️ Ubah</button>
    <button class="bahaya" onclick="mintaHapusProyek('${x.id}')">🗑 Hapus</button>
   </div></div>`).join("")}`:""}</div>`;}
window.tambahProyek=()=>{const data={nama:$("#fpNama").value,klien:$("#fpKlien").value,
   lokasi:$("#fpLokasi").value,nilaiKontrak:+$("#fpNilai").value||0};
  if(!data.nama.trim())return toast("Nama proyek wajib");
  const hasil=window._editProyek?editProyek(window._editProyek,data)
    :tambahProyekBaru(data);
  if(!hasil)return toast("Proyek tidak ditemukan");
  window._editProyek=null;window._bukaFormProyek=false;
  toast("Proyek tersimpan: "+hasil.nama);render();
  try{window.scrollTo(0,0);}catch(e){}};
window.mintaHapusProyek=id=>{const pr=S.proyek.find(x=>x.id===id);if(!pr)return;
  if(!confirm(`Hapus proyek "${pr.nama}" dari daftar?\n\nCatatan absen, gajian, RAB, dan riwayat proyek ini tetap tersimpan di data lokal.`))return;
  hapusProyek(id);toast("Proyek dihapus dari daftar, riwayatnya tetap tersimpan");render();};
function gulirKe(id){setTimeout(()=>document.getElementById(id)
  ?.scrollIntoView({behavior:"smooth",block:"start"}),50);}
window.gulirKe=gulirKe;
window.keView=(tujuan,anchor)=>{view=tujuan;
  if(anchor==="tambahPekerja")window._bukaTambahPekerja=true;
  if(anchor==="formProyek")window._bukaFormProyek=true;
  render();if(anchor)gulirKe(anchor);};
window.bukaFormProyek=()=>{window._editProyek=null;
  window._bukaFormProyek=true;view="dashboard";render();
  gulirKe("formProyek");
  setTimeout(()=>document.getElementById("fpNama")?.focus(),350);};
window.jadiMandorBuatProyek=()=>{
  if(!confirm("Tambah proyek itu tugas mandor/kontraktor.\n\nGanti peranmu jadi Mandor sekarang?"))return;
  aturPeranSaya("mandor",bidangTukangSaya());segarkanPemilihPeran();
  bukaFormProyek();};
window.hapusProyekDemo=()=>{
  if(!confirm("Hapus proyek demo ini beserta semua catatan demonya?\n\nProyek dan data buatanmu sendiri TIDAK dihapus."))return;
  const hasil=hapusDataDemo();window._editProyek=null;
  window._bukaFormProyek=false;
  toast(hasil.adaDemo?`Proyek demo terhapus (${hasil.dihapus} catatan demo). Data buatanmu aman`
    :"Tidak ada data demo");
  view="dashboard";render();
  try{window.scrollTo(0,0);}catch(e){}};

function pilihanRegu(id,nilai){return `<label>Filter regu bidang</label>
  <select id="${id}" onchange="window._${id}=this.value;render()">
  <option value="">Semua regu</option>
  ${reguPerKeahlian().map(g=>`<option value="${esc(g.bidang)}" ${nilai===g.bidang?"selected":""}>Regu ${esc(labelBidang(g.bidang))} (${g.jumlah} orang)</option>`).join("")}
  </select>`;}
function petaReguHTML(){return `<div class="kartu"><h2>Peta regu per bidang</h2>
  <p class="redup">Kenek, tukang, kepala tukang, dan mandor tiap bidang kelihatan sendiri-sendiri.</p>
  ${reguPerKeahlian().map(g=>`<h3>Regu ${esc(LABEL_BIDANG[g.bidang]||g.bidang)} — ${g.jumlah} orang · total tarif ${rp(g.totalTarif)}/hari</h3>
   <p class="redup">${TINGKAT_LIST.filter(t=>g.perTingkat[t])
     .map(t=>`${LABEL_TINGKAT[t]}: ${g.perTingkat[t]} orang`).join(" · ")}</p>
   <p class="besar">${g.anggota.map(o=>{const k=o.kombinasi.find(x=>x.bidang===g.bidang)||o.kombinasi[0];
     return `${esc(o.nama)} — ${esc(labelBidangTingkat(k.bidang,k.tingkat))} (${rp(k.tarifHarian)}/hari)`;}).join("<br>")}</p>
   ${internal()?`<button class="kecil sekunder" onclick="semuaHadir('${esc(g.bidang)}')">✅ Semua hadir regu ${esc(LABEL_BIDANG[g.bidang]||g.bidang)}</button>`:""}`).join("")||'<p class="redup">Belum ada pekerja.</p>'}
  </div>`;}
function formTHRBPJS(prefix,org){
  const o=org||{};
  return `<h3>THR</h3>
   <label>Tanggal mulai kerja</label>
   <input id="${prefix}MulaiKerja" type="date" value="${esc(o.tanggalMulaiKerja||"")}">
   <label class="cek"><input id="${prefix}ThrAktif" type="checkbox" ${o.thrAktif?"checked":""}>
    THR ditambah di slip gajian (sekali setahun)</label>
   <label>Hari kerja dalam sebulan untuk hitung THR</label>
   <input id="${prefix}ThrHari" type="number" min="1" value="${o.thrHariKerjaSebulan||25}">
   <label>THR diubah manual (Rp, kosongkan = hitung otomatis dari masa kerja)</label>
   <input id="${prefix}ThrManual" type="number" inputmode="numeric" value="${o.thrManual??""}">
   <p class="redup">Hitungan otomatis: masa kerja 12 bulan atau lebih = 1 kali upah sebulan; di bawah 12 bulan = masa kerja dibagi 12 kali upah sebulan. Upah sebulan = upah harian bidang utama dikali hari kerja sebulan.</p>
   <h3>BPJS Ketenagakerjaan</h3>
   <label class="cek"><input id="${prefix}BpjsTerdaftar" type="checkbox" ${o.bpjsTerdaftar?"checked":""}>
    Terdaftar BPJS Ketenagakerjaan</label>
   <label>Nomor BPJS (boleh kosong)</label>
   <input id="${prefix}BpjsNomor" value="${esc(o.bpjsNomor||"")}">
   <label>Iuran BPJS per bulan (Rp) — ASUMSI, ubah sesuai iuran sebenarnya</label>
   <input id="${prefix}BpjsIuran" type="number" inputmode="numeric" value="${o.bpjsIuran??BPJS_IURAN_AWAL}">
   <label class="cek"><input id="${prefix}BpjsPotong" type="checkbox" ${o.bpjsPotongAktif?"checked":""}>
    Potong iuran BPJS di slip gajian (sekali sebulan, tampil sebagai pengurang terpisah)</label>`;}
function bacaTHRBPJS(prefix){
  const ambil=id=>document.getElementById(prefix+id);
  if(!ambil("MulaiKerja"))return {};
  return {tanggalMulaiKerja:ambil("MulaiKerja").value,
    thrAktif:ambil("ThrAktif").checked,
    thrHariKerjaSebulan:+ambil("ThrHari").value||25,
    thrManual:ambil("ThrManual").value===""?null:+ambil("ThrManual").value||0,
    bpjsTerdaftar:ambil("BpjsTerdaftar").checked||ambil("BpjsPotong").checked,
    bpjsNomor:ambil("BpjsNomor").value.trim(),
    bpjsIuran:+ambil("BpjsIuran").value||0,
    bpjsPotongAktif:ambil("BpjsPotong").checked};}
function statusTHRBPJS(org){
  const thr=hitungTHR(org);
  const baris=[];
  baris.push(org.thrAktif
    ?`THR aktif: masa kerja ${thr.masaBulan} bulan, THR <span class="rp">${rp(thr.nominal)}</span>${thr.manual?" (diubah manual)":""}`
    :"THR tidak aktif");
  baris.push(org.bpjsTerdaftar
    ?`BPJS Ketenagakerjaan terdaftar${org.bpjsNomor?" nomor "+esc(org.bpjsNomor):""}, iuran ASUMSI <span class="rp">${rp(org.bpjsIuran)}</span>/bulan, potongan di slip ${org.bpjsPotongAktif?"AKTIF":"tidak aktif"}`
    :"BPJS Ketenagakerjaan belum terdaftar");
  return baris.join("<br>");}
function kartuPekerjaHTML(org){
  normalisasiPekerja(org);
  const edit=window._editPekerja===org.id;
  return `<div class="kartu-orang">
   <div class="nama-orang">${esc(org.nama)}${pekerjaAktif(org)?"":' <span class="badge">Status: tidak aktif</span>'}</div>
   <div class="besar">${org.kombinasi.map(k=>
     `${esc(labelBidangTingkat(k.bidang,k.tingkat))} · upah <span class="rp">${rp(k.tarifHarian)}</span> per hari${k.tarifOverride?" (upah khusus orang ini)":" (upah umum)"}`).join("<br>")}</div>
   <div class="besar">${statusTHRBPJS(org)}</div>
   ${edit?`<label>Nama</label><input id="edNama" value="${esc(org.nama)}">
    <h3>Bidang kerja orang ini (bisa lebih dari satu)</h3>
    ${org.kombinasi.map((k,idx)=>`<div class="kartu-orang">
     <div class="nama-orang">Bidang ${idx+1}${idx===0?" (utama)":""}: ${esc(labelBidangTingkat(k.bidang,k.tingkat))}</div>
     <label>Bidang kerja</label><select id="edKombBidang-${k.id}">${daftarBidang().map(b=>`<option value="${b}" ${k.bidang===b?"selected":""}>${esc(labelBidang(b))}</option>`).join("")}</select>
     <label>Tingkat</label><select id="edKombTingkat-${k.id}">${TINGKAT_LIST.map(t=>`<option value="${t}" ${k.tingkat===t?"selected":""}>${LABEL_TINGKAT[t]}</option>`).join("")}</select>
     <p class="redup">Upah umum ${esc(labelBidangTingkat(k.bidang,k.tingkat))}: ${rp(tarifTemplateUntuk(k.bidang,k.tingkat))}/hari</p>
     <label>Upah per hari bidang ini (Rp, kosongkan = upah umum)</label>
     <input id="edKombTarif-${k.id}" type="number" inputmode="numeric" value="${k.tarifOverride?k.tarifHarian:""}">
     <label>Upah lembur per jam bidang ini (Rp, boleh kosong)</label>
     <input id="edKombLembur-${k.id}" type="number" inputmode="numeric" value="${k.tarifLembur||""}">
     ${org.kombinasi.length>1?`<button class="bahaya" onclick="mintaHapusKombinasi('${org.id}','${k.id}')">🗑 Hapus bidang ini</button>`:""}
    </div>`).join("")}
    <button class="sekunder tombol-besar" onclick="tambahKombinasiUI('${org.id}')">➕ Tambah bidang lain untuk orang ini</button>
    <p class="redup">Contoh: satu orang bisa kenek listrik sekaligus tukang plafon, upahnya beda per bidang. Saat absen dipilih bidang yang dikerjakan hari itu. Upah baru hanya berlaku untuk absen sesudah ini; catatan lama tidak berubah.</p>
    ${formTHRBPJS("ed",org)}
    <div class="baris-tombol"><button onclick="simpanEditPekerja('${org.id}')">Simpan perubahan</button>
    <button class="sekunder" onclick="window._editPekerja=null;render()">Batal</button></div>`
   :`<div class="baris-tombol">
    <button class="sekunder" onclick="window._editPekerja='${org.id}';render()">✏️ Ubah</button>
    ${pekerjaAktif(org)
      ?`<button class="sekunder" onclick="ubahAktifPekerja('${org.id}',false)">Istirahatkan dulu</button>`
      :`<button class="sekunder" onclick="ubahAktifPekerja('${org.id}',true)">Aktifkan lagi</button>`}
    <button class="bahaya" onclick="mintaHapusPekerja('${org.id}')">🗑 Hapus</button></div>`}
  </div>`;}
window.tambahKombinasiUI=id=>{
  const org=S.pekerja.find(x=>x.id===id);if(!org)return;
  if(!confirm("Tambah bidang lain? Perubahan di form ini yang belum disimpan akan hilang — simpan dulu kalau ada yang baru diubah."))return;
  // bidang pertama yang belum dimiliki orang ini, tingkat tukang
  const punya=new Set(org.kombinasi.map(k=>k.bidang+":"+k.tingkat));
  const calon=BIDANG_LIST.flatMap(b=>TINGKAT_LIST.map(t=>[b,t]))
    .find(([b,t])=>!punya.has(b+":"+t));
  if(!calon)return toast("Semua bidang sudah ada");
  const komb=tambahKombinasiPekerja(id,{bidang:calon[0],tingkat:calon[1]});
  window._editPekerja=id;
  toast(komb?`Tersimpan: bidang ${labelBidangTingkat(komb.bidang,komb.tingkat)} ditambah, upah umum ${rp(komb.tarifHarian)}/hari — ubah di bawah lalu simpan`:"Bidang itu sudah ada");
  render();};
window.mintaHapusKombinasi=(id,kombinasiId)=>{
  const org=S.pekerja.find(x=>x.id===id);if(!org)return;
  const komb=org.kombinasi.find(k=>k.id===kombinasiId);if(!komb)return;
  if(!confirm(`Hapus bidang ${labelBidangTingkat(komb.bidang,komb.tingkat)} dari ${org.nama}? Catatan absen lama bidang itu tetap tersimpan.`))return;
  if(hapusKombinasiPekerja(id,kombinasiId)){
    window._editPekerja=id;
    toast(`Tersimpan: bidang ${labelBidangTingkat(komb.bidang,komb.tingkat)} dihapus dari ${org.nama}`);}
  else toast("Bidang terakhir tidak bisa dihapus");
  render();};
function vAbsen(){if(peran()==="owner")return `<h1>Absen</h1><p>Absen & upah adalah data internal mandor.</p>`;
  const p=proyek(),filter=window._filterReguAbsen||"";
  const tanggal=window._abCepatTanggal||hariIni();
  const daftar=S.absen.filter(a=>a.proyekId===p.id)
    .filter(a=>{const org=S.pekerja.find(x=>x.id===a.pekerjaId);
      return !filter||(a.bidangSnapshot||org?.bidang
        ||bidangDariKeahlian(a.keahlianSnapshot))===filter;})
    .sort((a,b)=>String(b.tanggal||"").localeCompare(String(a.tanggal||""))).slice(0,60);
  return `<h1>Absen</h1>${pilihanProyek()}
  <p class="badge">${labelPola()}</p>
  ${internal()?`<div class="kartu"><h2>Absen hari ini</h2>
   <p class="besar">Ketuk tombol untuk tiap orang. Langsung tersimpan, tidak perlu tombol simpan.</p>
   <label>Tanggal</label><input id="abCepatTanggal" type="date" value="${tanggal}"
     onchange="window._abCepatTanggal=this.value;render()">
   ${pilihanRegu("filterReguAbsen",filter)}
   <button class="tombol-besar" onclick="semuaHadir()">✅ Semua masuk 1 hari</button>
   <div id="abCepatDaftar">${daftarAbsenHari(tanggal,filter)}</div></div>
  ${vGPSAbsen()}
  <div class="kartu"><h2>Pekerja</h2>
   <p class="redup">Ubah upah, istirahatkan, atau hapus pekerja di sini. Menghapus pekerja tidak menghapus catatan absen dan gajian lamanya.</p>
   ${pekerjaTerdaftar().slice().sort((a,b)=>BIDANG_LIST.indexOf(a.bidang)-BIDANG_LIST.indexOf(b.bidang)
      ||TINGKAT_LIST.indexOf(b.tingkat)-TINGKAT_LIST.indexOf(a.tingkat)
      ||a.nama.localeCompare(b.nama))
     .map(kartuPekerjaHTML).join("")||'<p class="redup">Belum ada pekerja. Tambah di bawah ini.</p>'}
   <details class="lipat" id="tambahPekerja" ${window._bukaTambahPekerja?"open":""}><summary>➕ Tambah pekerja baru</summary>
    <label>Nama</label><input id="pkNama" placeholder="mis. Pak Dedi">
    <label>Bidang kerja</label><select id="pkBidang" onchange="pratinTarifPekerja('pk')">${daftarBidang().map(k=>`<option value="${k}">${esc(labelBidang(k))}</option>`).join("")}</select>
    <label>Tingkat</label><select id="pkTingkat" onchange="pratinTarifPekerja('pk')">${TINGKAT_LIST.map(k=>`<option value="${k}" ${k==="tukang"?"selected":""}>${LABEL_TINGKAT[k]}</option>`).join("")}</select>
    <p class="redup">Contoh: kenek listrik beda upahnya dengan kenek plafon dan tukang listrik.</p>
    <label>Upah per hari (Rp, boleh kosong)</label><input id="pkTarif" type="number" inputmode="numeric">
    <p class="redup" id="pkTarifUmum">Kalau dikosongkan, dipakai upah umum bidang+tingkat ini.</p>
    <label>Upah lembur per jam (Rp, boleh kosong)</label><input id="pkLembur" type="number" inputmode="numeric">
    <p class="redup">Kalau dikosongkan, lembur dihitung otomatis dari upah harian.</p>
    <h3>Bidang kedua (boleh kosong)</h3>
    <p class="redup">Isi kalau orang ini bisa dua bidang, mis. kenek listrik + tukang plafon. Bidang lain bisa ditambah lagi nanti lewat tombol Ubah.</p>
    <label>Bidang kerja kedua</label><select id="pkBidang2">
     <option value="">— tidak ada bidang kedua —</option>
     ${daftarBidang().map(k=>`<option value="${k}">${esc(labelBidang(k))}</option>`).join("")}</select>
    <label>Tingkat bidang kedua</label><select id="pkTingkat2">${TINGKAT_LIST.map(k=>`<option value="${k}" ${k==="tukang"?"selected":""}>${LABEL_TINGKAT[k]}</option>`).join("")}</select>
    <label>Upah per hari bidang kedua (Rp, boleh kosong = upah umum)</label>
    <input id="pkTarif2" type="number" inputmode="numeric">
    ${formTHRBPJS("pk",null)}
    <button class="tombol-besar" onclick="tambahPekerja()">➕ Simpan pekerja</button></details>
   <details class="lipat"><summary>🕐 Absen pakai jam masuk–pulang</summary>
    <label>Pekerja dan bidang yang dikerjakan</label><select id="abPekerja">${S.pekerja.filter(pekerjaAktif).flatMap(x=>x.kombinasi.map(k=>`<option value="${x.id}|${k.id}">${esc(x.nama)} — ${esc(labelBidangTingkat(k.bidang,k.tingkat))}, ${rp(k.tarifHarian)}/hari</option>`)).join("")}</select>
    <label>Tanggal</label><input id="abTanggal" type="date" value="${hariIni()}">
    <label>Cara hitung</label><select id="abMode" onchange="gantiModeAbsen()">
     <option value="jam">Jam masuk–pulang</option><option value="pecahan">Pilih hari (setengah, 1, 1,5, 2)</option></select>
    <div id="abBagianPecahan" style="display:none"><label>Berapa hari?</label>
     <select id="abPecahan">${[0,0.5,1,1.5,2].map(v=>`<option value="${v}" ${v===1?"selected":""}>${v===0?"Tidak masuk":fmtHari(v)+" hari"}</option>`).join("")}</select></div>
    <div id="abBagianJam">
     <label>Jam masuk</label><input id="abJamMasuk" type="time" value="08:00" oninput="pratinjamJam()">
     <label>Jam pulang</label><input id="abJamPulang" type="time" value="16:00" oninput="pratinjamJam()">
     <label>Istirahat (jam)</label><input id="abIstirahat" type="number" step="0.25" min="0" value="1" oninput="pratinjamJam()">
     <label>Jam kerja 1 hari penuh</label><input id="abJamStandar" type="number" step="0.5" min="1" value="7" oninput="pratinjamJam()">
     <p id="abPratinjam" class="besar"></p></div>
    <label>Lembur tambahan (jam)</label><input id="abLembur" type="number" step="0.5" min="0" value="0">
    <p class="redup">Isi hanya kalau ada lembur di luar jam kerja biasa.</p>
    <button onclick="tambahAbsen()">Simpan absen</button></details>
  </div>
  <details class="kartu lipat"><summary>👷 Regu per bidang (kenek + tukang)</summary>${petaReguHTML()}</details>`:""}
  <div class="kartu"><h2>Catatan absen terakhir</h2>
  ${daftar.map(a=>{const org=S.pekerja.find(x=>x.id===a.pekerjaId),pec=pecahanAbsen(a);
    const upah=hitungUpahAbsen(a,org,p).total;
    return `<div class="riwayat-kartu"><div>
      <div class="nama-orang">${esc(org?.nama||"-")}</div>
      <div class="redup">${fmtTanggalID(a.tanggal)} · ${esc(labelSnapshot(a,org))}${a.mode==="jam"?` · ${esc(a.jamMasuk||"")}–${esc(a.jamPulang||"")}`:""}</div></div>
     <div class="riwayat-angka"><strong>${pec===0?"Tidak masuk":fmtHari(pec)+" hari"}</strong>
      <div>${rp(upah)}</div>${a.lemburJam?`<div class="redup">lembur ${fmtHari(a.lemburJam)} jam</div>`:""}
      ${a.gps?`<div class="redup">📍 ${a.gps.jarak} m · ${a.gps.dalamRadius?"di dalam area":"di luar area"}</div>`:""}</div></div>`;}).join("")
    ||'<p class="redup">Belum ada catatan absen.</p>'}</div>`;}
window.gantiModeAbsen=()=>{const jam=$("#abMode").value==="jam";
  $("#abBagianPecahan").style.display=jam?"none":"";
  $("#abBagianJam").style.display=jam?"":"none";if(jam)pratinjamJam();};
window.pratinjamJam=()=>{const [pidAb,kidAb]=String($("#abPekerja").value).split("|");
  const org=S.pekerja.find(x=>x.id===pidAb);
  const kombAb=org?cariKombinasi(org,kidAb):null;
  const h=pecahanDariJam($("#abJamMasuk").value,$("#abJamPulang").value,
    +$("#abIstirahat").value||0,+$("#abJamStandar").value||7);
  $("#abPratinjam").textContent=h?`Kerja bersih ${fmtHari(h.jamBersih)} jam = ${fmtHari(h.pecahan)} hari, upahnya ${rp(Math.round(h.pecahan*(kombAb?.tarifHarian||org?.tarifHarian||0)))}`:"Isi jam masuk & pulang dulu.";};
function periodeTerkunci(proyekId,tanggal){return S.periode.find(x=>x.proyekId===proyekId
  &&x.status==="terbayar"&&tanggal>=x.mingguMulai&&tanggal<=x.mingguSelesai);}
window.tambahAbsen=()=>{const tanggal=$("#abTanggal").value;
  if(periodeTerkunci(proyekAktif,tanggal))
   return toast("Minggu itu sudah dibayar — absennya tidak bisa diubah");
  const [pidAb,kidAb]=String($("#abPekerja").value).split("|");
  const org=S.pekerja.find(x=>x.id===pidAb);if(!org)return toast("Pilih pekerja dulu");
  let pecahan,extra={};
  if($("#abMode").value==="jam"){
    const h=pecahanDariJam($("#abJamMasuk").value,$("#abJamPulang").value,
      +$("#abIstirahat").value||0,+$("#abJamStandar").value||7);
    if(!h)return toast("Jam masuk/pulang belum benar");
    pecahan=h.pecahan;extra={mode:"jam",jamMasuk:$("#abJamMasuk").value,
      jamPulang:$("#abJamPulang").value,istirahatJam:+$("#abIstirahat").value||0,
      jamStandar:h.jamStandar,jamBersih:h.jamBersih};
  }else pecahan=+$("#abPecahan").value||0;
  let lemburInput=pecahan>0?(+$("#abLembur").value||0):0;
  if(pecahan>1&&lemburInput>0){lemburInput=0;
    toast("Kerja 1,5/2 hari sudah termasuk lembur malam");}
  const lama=S.absen.find(x=>x.proyekId===proyekAktif&&x.pekerjaId===org.id&&x.tanggal===tanggal);
  const kombDipilih=cariKombinasi(org,kidAb);
  const bidangSama=lama&&lama.bidangSnapshot===kombDipilih?.bidang
    &&lama.tingkatSnapshot===kombDipilih?.tingkat;
  const a=buatAbsen(org,tanggal,pecahan,{...extra,lemburJam:lemburInput,
    kombinasiId:kidAb,
    ...(bidangSama&&lama.tarifSnapshot!=null?{tarifSnapshot:lama.tarifSnapshot,
      keahlianSnapshot:lama.keahlianSnapshot}:{})});
  S.absen=S.absen.filter(x=>x!==lama);
  S.absen.push(a);simpan();toast(`Tersimpan: ${org.nama} ${fmtHari(pecahan)} hari, ${rp(Math.round(pecahan*a.tarifSnapshot))}`);render();};
window.pratinTarifPekerja=prefix=>{
  const bidang=$("#"+prefix+"Bidang")?.value,tingkat=$("#"+prefix+"Tingkat")?.value;
  const el=$("#"+prefix+"TarifUmum");if(!el||!bidang||!tingkat)return;
  el.textContent=`Upah umum ${labelBidangTingkat(bidang,tingkat)}: ${rp(tarifTemplateUntuk(bidang,tingkat))}/hari. Kosongkan upah kalau mau pakai angka ini.`;};
window.tambahPekerja=()=>{
  const kombinasi=[{bidang:$("#pkBidang").value,tingkat:$("#pkTingkat").value,
    tarifHarian:+$("#pkTarif").value>0?+$("#pkTarif").value:null,
    tarifOverride:+$("#pkTarif").value>0,
    tarifLembur:+$("#pkLembur").value||0}];
  if($("#pkBidang2").value){
    if($("#pkBidang2").value===kombinasi[0].bidang
       &&$("#pkTingkat2").value===kombinasi[0].tingkat)
      return toast("Bidang kedua sama dengan bidang pertama — ubah salah satu");
    kombinasi.push({bidang:$("#pkBidang2").value,
      tingkat:$("#pkTingkat2").value,
      tarifHarian:+$("#pkTarif2").value>0?+$("#pkTarif2").value:null,
      tarifOverride:+$("#pkTarif2").value>0,tarifLembur:0});}
  const org=tambahPekerjaBaru({nama:$("#pkNama").value,kombinasi,
   ...bacaTHRBPJS("pk")});
  if(!org)return toast("Nama pekerja diisi dulu");
  window._bukaTambahPekerja=false;
  toast(`Tersimpan: ${org.nama} (${labelPekerja(org)}), upah ${rp(org.tarifHarian)}/hari`);render();};
const LABEL_PECAHAN={0:"Tidak masuk","0.5":"Setengah hari",1:"1 hari","1.5":"1,5 hari",2:"2 hari"};
function daftarAbsenHari(tanggal,filter=""){
  const tercatat=S.absen.filter(a=>a.proyekId===proyekAktif&&a.tanggal===tanggal);
  const orang=S.pekerja.filter(o=>(pekerjaAktif(o)||tercatat.some(a=>a.pekerjaId===o.id))
      &&(!filter||o.kombinasi.some(k=>k.bidang===filter)))
    .sort((a,b)=>BIDANG_LIST.indexOf(a.bidang)-BIDANG_LIST.indexOf(b.bidang)
      ||TINGKAT_LIST.indexOf(b.tingkat)-TINGKAT_LIST.indexOf(a.tingkat)
      ||a.nama.localeCompare(b.nama));
  if(!orang.length)return '<p class="besar">Belum ada pekerja aktif. Tambah pekerja di bawah ini.</p>';
  return orang.map(org=>{const a=tercatat.find(x=>x.pekerjaId===org.id);
   const pec=a?pecahanAbsen(a):null;
   const upah=a?hitungUpahAbsen(a,org).total:0;
   const pilih=(window._kombPilih||{})[org.id];
   const kombAktif=a?cariKombinasi(org,{bidang:a.bidangSnapshot,
       tingkat:a.tingkatSnapshot})
     :cariKombinasi(org,pilih);
   return `<div class="kartu-orang">
    <div class="nama-orang">${esc(org.nama)}</div>
    <div class="besar">${org.kombinasi.map(k=>
      `${esc(labelBidangTingkat(k.bidang,k.tingkat))} · upah <span class="rp">${rp(k.tarifHarian)}</span> per hari`).join("<br>")}</div>
    ${org.kombinasi.length>1?`<p class="besar"><strong>Bidang yang dikerjakan hari ini:</strong></p>
    <div class="chip-baris">${org.kombinasi.map(k=>
      `<button class="chip chip-bidang ${kombAktif&&kombAktif.id===k.id?"aktif":""}"
        onclick="pilihBidangAbsen('${org.id}','${tanggal}','${k.id}')">${kombAktif&&kombAktif.id===k.id?"✓ Dipilih: ":""}${esc(labelBidangTingkat(k.bidang,k.tingkat))} · ${rp(k.tarifHarian)}/hari</button>`).join("")}</div>`:""}
    <div class="chip-baris">${[0,0.5,1,1.5,2].map(v=>
      `<button class="chip ${pec===v?"aktif":""}" onclick="ketukPecahan('${org.id}','${tanggal}',${v})">${pec===v?"✓ ":""}${LABEL_PECAHAN[v]}</button>`).join("")}</div>
    <div class="besar status-teks">${a?`Status tersimpan: ${pec===0?"Tidak masuk":fmtHari(pec)+" hari"} · ${esc(labelSnapshot(a,org))} · upah hari ini <span class="rp">${rp(upah)}</span>`
      :"Status: belum diabsen — ketuk salah satu tombol di atas."}</div>
    ${a&&pec>0&&pec<=1?`<label>Lembur tambahan (jam)</label>
      <input type="number" step="0.5" min="0" value="${a.lemburJam||0}"
       onchange="ubahAbsenCepat('${a.id}',null,this.value)">`:""}
   </div>`;}).join("");}
window.pilihBidangAbsen=(pekerjaId,tanggal,kombinasiId)=>{
  if(periodeTerkunci(proyekAktif,tanggal))return toast("Minggu itu sudah dibayar — absennya tidak bisa diubah");
  const org=S.pekerja.find(x=>x.id===pekerjaId);if(!org||org.terhapus)return;
  const komb=cariKombinasi(org,kombinasiId);if(!komb)return;
  window._kombPilih=window._kombPilih||{};
  window._kombPilih[pekerjaId]=komb.id;
  window._abCepatTanggal=tanggal;
  const a=S.absen.find(x=>x.proyekId===proyekAktif&&x.pekerjaId===pekerjaId&&x.tanggal===tanggal);
  if(a){a.bidangSnapshot=komb.bidang;a.tingkatSnapshot=komb.tingkat;
    a.kombinasiIdSnapshot=komb.id;a.tarifSnapshot=komb.tarifHarian;
    a.keahlianSnapshot=(komb.bidang==="umum"
      &&(komb.tingkat==="kenek"||komb.tingkat==="mandor"))
      ?komb.tingkat:komb.bidang;
    simpan();
    toast(`Tersimpan: ${org.nama} hari ini ${labelBidangTingkat(komb.bidang,komb.tingkat)}, upah ${rp(hitungUpahAbsen(a,org).total)}`);}
  else toast(`Bidang dipilih: ${org.nama} ${labelBidangTingkat(komb.bidang,komb.tingkat)} ${rp(komb.tarifHarian)}/hari — sekarang ketuk tombol harinya`);
  render();};
window.ketukPecahan=(pekerjaId,tanggal,pecahan)=>{
  if(periodeTerkunci(proyekAktif,tanggal))return toast("Minggu itu sudah dibayar — absennya tidak bisa diubah");
  const org=S.pekerja.find(x=>x.id===pekerjaId);if(!org||org.terhapus)return;
  window._abCepatTanggal=tanggal;
  let a=S.absen.find(x=>x.proyekId===proyekAktif&&x.pekerjaId===pekerjaId&&x.tanggal===tanggal);
  if(a){if(a.tarifSnapshot==null){a.tarifSnapshot=org.tarifHarian;a.keahlianSnapshot=org.keahlian;a.bidangSnapshot=org.bidang;a.tingkatSnapshot=org.tingkat;}
    a.pecahan=pecahan;a.status=statusDariPecahan(pecahan);a.mode="pecahan";
    if(pecahan>1||pecahan<=0)a.lemburJam=0;
    const set=pengaturanGajian();
    a.tunjanganSnapshot=set.tunjanganTerpisah&&pecahan>0
      ?Math.round(Math.min(pecahan,1)*(set.uangMakanPerHari+set.uangTransportPerHari)):0;
  }else{a=buatAbsen(org,tanggal,pecahan,
      {kombinasiId:(window._kombPilih||{})[pekerjaId]});S.absen.push(a);}
  simpan();
  toast(`Tersimpan: ${org.nama} ${labelSnapshot(a,org)}: ${pecahan===0?"tidak masuk":fmtHari(pecahan)+" hari"} — upah ${rp(hitungUpahAbsen(a,org).total)}`);
  render();};
window.semuaHadir=(bidang)=>{const el=$("#abCepatTanggal");
  const tanggal=el?el.value:(window._abCepatTanggal||hariIni());
  if(periodeTerkunci(proyekAktif,tanggal))return toast("Minggu itu sudah dibayar — absennya tidak bisa diubah");
  window._abCepatTanggal=tanggal;
  S.pekerja.filter(org=>pekerjaAktif(org)
    &&(!bidang||org.kombinasi.some(k=>k.bidang===bidang))).forEach(org=>{
   if(!S.absen.some(a=>a.proyekId===proyekAktif&&a.pekerjaId===org.id&&a.tanggal===tanggal)){
    const kombBidang=bidang?org.kombinasi.find(k=>k.bidang===bidang):null;
    S.absen.push(buatAbsen(org,tanggal,1,
      {kombinasiId:kombBidang?kombBidang.id:(window._kombPilih||{})[org.id]}));}});
  simpan();toast(bidang?`Tersimpan: regu ${LABEL_BIDANG[bidang]||bidang} semua masuk 1 hari`:"Tersimpan: semua masuk 1 hari — yang beda, ketuk tombolnya");render();};
window.ubahAbsenCepat=(id,pecahan,lembur)=>{const a=S.absen.find(x=>x.id===id);if(!a)return;
  if(periodeTerkunci(a.proyekId,a.tanggal))return toast("Minggu itu sudah dibayar — absennya tidak bisa diubah");
  const org=S.pekerja.find(x=>x.id===a.pekerjaId);
  if(a.tarifSnapshot==null&&org){a.tarifSnapshot=org.tarifHarian;a.keahlianSnapshot=org.keahlian;a.bidangSnapshot=org.bidang;a.tingkatSnapshot=org.tingkat;}
  if(pecahan!=null){a.pecahan=+pecahan||0;a.status=statusDariPecahan(a.pecahan);a.mode="pecahan";
    if(a.pecahan>1&&a.lemburJam>0){a.lemburJam=0;toast("Kerja lebih dari 1 hari sudah termasuk lembur malam");}}
  if(lembur!=null)a.lemburJam=+lembur||0;
  if(pecahanAbsen(a)<=0)a.lemburJam=0; simpan();toast("Tersimpan: absen diperbarui");render();};
/* ---------- kelola pekerja: ubah / istirahatkan / hapus ----------
   Hapus = tandai terhapus saja. Catatan absen, kasbon, dan slip gajian
   lama TIDAK ikut hilang dan tetap terbaca namanya. */
function editPekerja(id,ubah={}){const org=S.pekerja.find(x=>x.id===id);
  if(!org||org.terhapus)return null;
  normalisasiPekerja(org);
  if(ubah.nama!=null&&String(ubah.nama).trim())org.nama=String(ubah.nama).trim();
  if(Array.isArray(ubah.kombinasi)&&ubah.kombinasi.length)
    org.kombinasi=ubah.kombinasi;
  else{
    const utama=org.kombinasi[0];
    if(BIDANG_LIST.includes(ubah.bidang))utama.bidang=ubah.bidang;
    if(TINGKAT_LIST.includes(ubah.tingkat))utama.tingkat=ubah.tingkat;
    if(ubah.keahlian&&ubah.bidang==null&&ubah.tingkat==null){
      utama.bidang=bidangDariKeahlian(ubah.keahlian);
      utama.tingkat=tingkatDariKeahlian(ubah.keahlian);}
    if(ubah.tarifHarian!=null&&+ubah.tarifHarian>=0){
      utama.tarifHarian=+ubah.tarifHarian;utama.tarifOverride=true;}
    if(ubah.tarifLembur!=null&&+ubah.tarifLembur>=0)
      utama.tarifLembur=+ubah.tarifLembur;}
  if(ubah.tanggalMulaiKerja!=null)org.tanggalMulaiKerja=ubah.tanggalMulaiKerja;
  if(ubah.thrAktif!=null)org.thrAktif=!!ubah.thrAktif;
  if(ubah.thrHariKerjaSebulan!=null&&+ubah.thrHariKerjaSebulan>0)
    org.thrHariKerjaSebulan=+ubah.thrHariKerjaSebulan;
  if(ubah.thrManual!==undefined)
    org.thrManual=ubah.thrManual==null||ubah.thrManual===""?null
      :Math.max(0,+ubah.thrManual||0);
  if(ubah.bpjsTerdaftar!=null)org.bpjsTerdaftar=!!ubah.bpjsTerdaftar;
  if(ubah.bpjsNomor!=null)org.bpjsNomor=String(ubah.bpjsNomor);
  if(ubah.bpjsIuran!=null&&+ubah.bpjsIuran>=0)org.bpjsIuran=+ubah.bpjsIuran;
  if(ubah.bpjsPotongAktif!=null)org.bpjsPotongAktif=!!ubah.bpjsPotongAktif;
  if(org.bpjsPotongAktif)org.bpjsTerdaftar=true;
  normalisasiPekerja(org);
  simpan();return org;}
function hapusPekerja(id){const org=S.pekerja.find(x=>x.id===id);
  if(!org||org.terhapus)return null;
  org.terhapus=true;org.aktif=false;simpan();return org;}
function aturAktifPekerja(id,aktif){const org=S.pekerja.find(x=>x.id===id);
  if(!org||org.terhapus)return null;
  org.aktif=!!aktif;simpan();return org;}
window.simpanEditPekerja=id=>{
  const lama=S.pekerja.find(x=>x.id===id);if(!lama)return;
  const kombinasi=lama.kombinasi.map(k=>({
    id:k.id,bidang:$("#edKombBidang-"+k.id).value,
    tingkat:$("#edKombTingkat-"+k.id).value,
    tarifHarian:$("#edKombTarif-"+k.id).value===""?null
      :+$("#edKombTarif-"+k.id).value||0,
    tarifOverride:$("#edKombTarif-"+k.id).value!=="",
    tarifLembur:+$("#edKombLembur-"+k.id).value||0}));
  const kunci=kombinasi.map(k=>k.bidang+":"+k.tingkat);
  if(new Set(kunci).size!==kunci.length)
    return toast("Ada bidang+tingkat yang sama dua kali — ubah salah satu");
  const org=editPekerja(id,{nama:$("#edNama").value,kombinasi,
    ...bacaTHRBPJS("ed")});
  window._editPekerja=null;
  toast(org?`Tersimpan: data ${org.nama} diperbarui`:"Pekerja tidak ditemukan");render();};
window.ubahAktifPekerja=(id,aktif)=>{const org=aturAktifPekerja(id,aktif);
  toast(org?(aktif?`${org.nama} aktif lagi`:`${org.nama} diistirahatkan — tidak muncul di absen`):"Pekerja tidak ditemukan");
  render();};
window.mintaHapusPekerja=id=>{const org=S.pekerja.find(x=>x.id===id);if(!org)return;
  const ketik=prompt(`Hapus ${org.nama} dari daftar pekerja?\n\nCatatan absen dan gajian lamanya tetap tersimpan.\n\nKalau yakin, ketik nama persis: ${org.nama}`);
  if(ketik!==org.nama)return toast("Tidak jadi dihapus");
  hapusPekerja(id);toast(`${org.nama} dihapus dari daftar pekerja`);render();};

function vBayar(){if(peran()==="owner")return `<h1>Gajian</h1><p>Upah internal mandor, tidak ditampilkan ke owner.</p>`;
  const p=proyek();const daftar=S.periode.filter(x=>x.proyekId===p.id).sort((a,b)=>b.mingguMulai.localeCompare(a.mingguMulai));
  const filterBayar=window._filterReguBayar||"";
  const totalBelumDibayar=daftar.filter(x=>x.status!=="terbayar")
    .reduce((t,x)=>t+x.totalKewajiban,0);
  return `<h1>Gajian Mandor</h1>${pilihanProyek()}
  <div class="kartu"><div class="total-gajian"><span class="label-total">Total gajian belum dibayar</span>${rp(totalBelumDibayar)}</div>
  <p class="badge">${labelPola()}</p>
  <p class="besar">Absensi Sabtu/Minggu masuk periode yang sama sebagai pecahan/lembur akhir pekan. THR ditambah sekali setahun dan iuran BPJS dipotong sekali sebulan, hanya untuk pekerja yang mengaktifkannya.</p></div>
  ${pilihanRegu("filterReguBayar",filterBayar)}
  ${internal()?`<div class="kartu"><h2>Pengaturan gajian proyek ini</h2>
   <label>Pola kerja & bayar</label><select id="setPolaKerja">
    <option value="senin-jumat" ${pengaturanGajian().polaKerja==="senin-jumat"?"selected":""}>Kerja Senin-Jumat, bayar Sabtu</option>
    <option value="senin-sabtu" ${pengaturanGajian().polaKerja==="senin-sabtu"?"selected":""}>Kerja Senin-Sabtu, bayar Sabtu sore (praktik umum)</option>
    <option value="dua-mingguan" ${pengaturanGajian().polaKerja==="dua-mingguan"?"selected":""}>Gajian 2 mingguan, bayar Sabtu minggu kedua</option></select>
   <label>Model lembur</label><select id="setModelLembur">
    ${Object.entries(LABEL_MODEL_LEMBUR).map(([k,v])=>`<option value="${k}" ${pengaturanGajian().modelLembur===k?"selected":""}>${v}</option>`).join("")}</select>
   <label>Uang makan per hari hadir (Rp)</label><input id="setUangMakan" type="number" min="0" value="${pengaturanGajian().uangMakanPerHari}">
   <label>Uang transport per hari hadir (Rp)</label><input id="setUangTransport" type="number" min="0" value="${pengaturanGajian().uangTransportPerHari}">
   <label>Uang makan/transport</label><select id="setTunjanganTerpisah">
    <option value="termasuk" ${!pengaturanGajian().tunjanganTerpisah?"selected":""}>Sudah termasuk tarif harian</option>
    <option value="terpisah" ${pengaturanGajian().tunjanganTerpisah?"selected":""}>Terpisah, ditambah per hari hadir (setengah hari = setengah)</option></select>
   <button class="sekunder tombol-besar" onclick="simpanPengaturanGajian()">Simpan pengaturan</button>
   <p class="redup">Berlaku untuk absensi/periode yang dihitung sesudahnya; periode terkunci tidak berubah.</p></div>
  <div class="kartu"><h2>Hitung gajian periode ini</h2>
   <label>Tanggal dalam periode gaji (${labelPola()})</label>
   <input id="byTanggal" type="date" value="${hariIni()}">
   <button class="tombol-besar" onclick="hitungGajian()">Hitung dari absen − kasbon</button>
   <h2>Catat kasbon</h2><label>Pekerja</label><select id="kbPekerja">${S.pekerja.filter(pekerjaAktif).map(x=>`<option value="${x.id}">${esc(x.nama)} (${esc(labelPekerja(x))})</option>`).join("")}</select>
   <label>Tanggal</label><input id="kbTanggal" type="date" value="${hariIni()}">
   <label>Jumlah kasbon (Rp)</label><input id="kbJumlah" type="number">
   <button class="sekunder tombol-besar" onclick="tambahKasbon()">Simpan kasbon</button>
   <p class="redup">Kasbon belum lunas: ${S.kasbon.filter(k=>k.proyekId===p.id&&k.sisa>0).map(k=>`${esc(namaPekerja(k.pekerjaId))} ${rp(k.sisa)}`).join(" · ")||"tidak ada"}</p>
   <h3>Semua kasbon proyek ini</h3>
   ${S.kasbon.filter(k=>k.proyekId===p.id).slice().sort((a,b)=>String(b.tanggal||"").localeCompare(String(a.tanggal||"")))
     .map(k=>{const org=S.pekerja.find(x=>x.id===k.pekerjaId);return `<div class="kartu-orang">
      <div class="nama-orang">${esc(org?.nama||namaPekerja(k.pekerjaId))}</div>
      <div class="besar">${org?esc(labelPekerja(org))+" · ":""}${fmtTanggalID(k.tanggal)} · kasbon ${rp(k.jumlah)} · sisa <strong>${rp(k.sisa)}</strong>${k.keterangan?` · ${esc(k.keterangan)}`:""}</div>
      <div class="baris-tombol">
       <button class="sekunder" onclick="editKasbonUI('${k.id}')">✏️ Ubah kasbon</button>
       <button class="bahaya" onclick="hapusKasbonUI('${k.id}')">🗑 Hapus kasbon</button>
      </div></div>`;}).join("")||'<p class="besar">Belum ada kasbon.</p>'}
   </div>`:""}
  ${daftar.map(per=>{const items=per.items.filter(i=>!filterBayar
     ||(i.rincianPerBidang||[]).some(g=>g.bidang===filterBayar)
     ||(i.bidang||S.pekerja.find(x=>x.id===i.pekerjaId)?.bidang||bidangDariKeahlian(i.keahlian))===filterBayar);
   const subtotalRegu=items.reduce((t,i)=>t+i.sisaBayar,0);
   return `<div class="kartu">
   <div class="total-gajian"><span class="label-total">Total bayar periode ini${filterBayar?` (regu ${esc(LABEL_BIDANG[filterBayar]||filterBayar)})`:""}</span>${rp(filterBayar?subtotalRegu:per.totalKewajiban)}</div>
   <p class="besar"><strong>${esc(per.pola||labelPola())}</strong><br>
   Periode ${fmtTanggalID(per.mingguMulai)} sampai ${fmtTanggalID(per.kerjaSelesai||tambahHari(per.mingguMulai,4))}<br>
   Bayar Sabtu ${fmtTanggalID(per.tanggalBayar)} · absensi akhir pekan sampai ${fmtTanggalID(per.mingguSelesai)} ikut periode ini</p>
   <p class="status-teks">Status: ${per.status==="terbayar"?"SUDAH DIBAYAR (terkunci, tidak bisa diubah)":"BELUM DIBAYAR (draft)"}</p>
   ${items.map(i=>`<div class="kartu-orang">
     <div class="nama-orang">${esc(i.nama||namaPekerja(i.pekerjaId))}</div>
     <div class="besar">${esc(i.label||labelKeahlian(i.keahlian||"-"))}</div>
     ${(i.rincianPerBidang||[]).length>1?i.rincianPerBidang.map(g=>
       `<div class="label-nilai"><span>${esc(g.label)} · ${fmtHari(g.hari)} hari</span><span class="nilai">${rp(g.upah)}</span></div>`).join(""):""}
     <div class="label-nilai"><span>Hari masuk</span><span class="nilai">${fmtHari(i.hariHadir)} hari</span></div>
     <div class="label-nilai"><span>Lembur</span><span class="nilai">${fmtHari(i.lemburJam)} jam</span></div>
     <div class="label-nilai"><span>Upah kotor</span><span class="nilai">${rp(i.upahKotor)}</span></div>
     ${i.thr?`<div class="label-nilai"><span>THR (tambah)</span><span class="nilai">+${rp(i.thr)}</span></div>`:""}
     <div class="label-nilai"><span>Potong kasbon</span><span class="nilai">−${rp(i.potongKasbon)}</span></div>
     ${i.potongBPJS?`<div class="label-nilai"><span>Potongan BPJS Ketenagakerjaan (pengurang terpisah)</span><span class="nilai">−${rp(i.potongBPJS)}</span></div>`:""}
     <div class="label-nilai"><span><strong>Dibayar</strong></span><span class="nilai">${rp(i.sisaBayar)}</span></div>
    </div>`).join("")||'<p class="besar">Tidak ada pekerja di regu ini pada periode ini.</p>'}
   ${items.map(i=>slipHTML(i)).join("")}
   <p class="besar">${(per.audit||[]).map(a=>`${a.tanggal} — ${esc(a.aksi)}${a.catatan?": "+esc(a.catatan):""}`).join("<br>")}</p>
   <button class="sekunder tombol-besar" onclick="kirimWA('${per.id}')">Kirim rekap via WhatsApp</button>
   ${internal()?(per.status==="terbayar"
     ?`<button class="sekunder tombol-besar" onclick="batalKunciPeriode('${per.id}')">Batalkan kunci periode</button>`
     :`<button class="tombol-besar" onclick="kunciPeriode('${per.id}')">✓ Sudah dibayar — kunci periode ini</button>`):""}
   </div>`;}).join("")||'<p class="besar">Belum ada periode gajian. Hitung dari absen di atas.</p>'}
  ${internal()?vBorongSetoran():""}
  ${internal()?`<div class="kartu"><h2>Laporan gajian</h2>
   <div class="baris-tombol">
    <button class="sekunder" onclick="cetakLaporan('gajian')">🖨️ Cetak / PDF rekap gajian</button>
    <button class="sekunder" onclick="unduhCSVGajian()">⬇️ CSV gajian (Excel)</button>
   </div></div>`:""}
  ${internal()?vRekapBulanan():""}`;}
window.kunciPeriode=id=>{const per=S.periode.find(x=>x.id===id);if(!per||per.status==="terbayar")return;
  per.status="terbayar";per.audit=[...(per.audit||[]),{aksi:"dibayar & dikunci",tanggal:hariIni(),catatan:""}];
  per.items.forEach(i=>i.status="dibayar");simpan();toast("Tersimpan: periode sudah dibayar dan dikunci — tidak bisa dihitung ulang");render();};
window.batalKunciPeriode=id=>{const per=S.periode.find(x=>x.id===id);if(!per)return;
  const catatan=prompt("Alasan batalkan kunci (masuk audit):","");if(catatan==null)return;
  per.status="draft";per.audit=[...(per.audit||[]),{aksi:"kunci dibatalkan",tanggal:hariIni(),catatan}];
  per.items.forEach(i=>i.status="belum");simpan();toast("Tersimpan: kunci dibatalkan (tercatat audit)");render();};
function rekapBulanan(proyekId,bulan,filterKeahlian=""){ // bulan "YYYY-MM"
  const periode=S.periode.filter(x=>x.proyekId===proyekId&&x.mingguMulai.startsWith(bulan));
  const perOrang={};
  periode.forEach(per=>per.items.forEach(i=>{const org=S.pekerja.find(x=>x.id===i.pekerjaId);
    if(filterKeahlian&&(i.bidang||org?.bidang||bidangDariKeahlian(i.keahlian))!==filterKeahlian)return;
    const k=i.pekerjaId;perOrang[k]=perOrang[k]||{nama:i.nama||org?.nama||"-",
     keahlian:i.keahlian||org?.keahlian||"-",bidang:i.bidang||org?.bidang||"umum",
     tingkat:i.tingkat||org?.tingkat||"tukang",
     label:i.label||(org?labelPekerja(org):labelKeahlian(i.keahlian||"")),
     hari:0,lembur:0,kotor:0,kasbon:0,thr:0,bpjs:0,dibayar:0};
    const r=perOrang[k];r.hari+=i.hariHadir;r.lembur+=i.lemburJam;r.kotor+=i.upahKotor;
    r.kasbon+=i.potongKasbon;r.thr+=i.thr||0;r.bpjs+=i.potongBPJS||0;
    r.dibayar+=i.sisaBayar;}));
  const absenBulan=S.absen.filter(a=>a.proyekId===proyekId&&a.tanggal.startsWith(bulan));
  const kasbonSisa=S.kasbon.filter(k=>k.proyekId===proyekId&&k.sisa>0)
    .reduce((s,k)=>s+k.sisa,0);
  const baris=Object.values(perOrang).sort((a,b)=>a.nama.localeCompare(b.nama));
  const perKeahlian={};baris.forEach(r=>{perKeahlian[r.keahlian]=(perKeahlian[r.keahlian]||0)+r.dibayar;});
  return {bulan,periode:periode.length,absenHari:absenBulan.length,baris,perKeahlian,kasbonSisa,
   totalKewajiban:baris.reduce((s,r)=>s+r.dibayar,0),
   totalKotor:baris.reduce((s,r)=>s+r.kotor,0),totalKasbon:baris.reduce((s,r)=>s+r.kasbon,0),
   totalTHR:baris.reduce((s,r)=>s+r.thr,0),totalBPJS:baris.reduce((s,r)=>s+r.bpjs,0)};}
function vRekapBulanan(){const bulan=window._bulanRekap||hariIni().slice(0,7);
  const filter=window._filterReguBayar||"",r=rekapBulanan(proyekAktif,bulan,filter);
  return `<div class="kartu"><h2>Rekap gajian bulanan${filter?` — regu ${esc(LABEL_BIDANG[filter]||filter)}`:""}</h2>
  <p class="besar">${labelPola()} (semua periode gajian yang mulai di bulan ini digabung, termasuk pola 2 mingguan).</p>
  <label>Bulan</label><input id="rkBulan" type="month" value="${bulan}"
   onchange="window._bulanRekap=this.value;render()">
  <p class="redup">${r.periode} periode mingguan mulai di bulan ini · ${r.absenHari} catatan absen bulan ini ·
  kasbon masih sisa ${rp(r.kasbonSisa)}</p>
  ${r.baris.length?r.baris.map(x=>`<div class="kartu-orang">
    <div class="nama-orang">${esc(x.nama)}</div>
    <div class="besar">${esc(x.label||x.keahlian)}</div>
    <div class="label-nilai"><span>Hari masuk</span><span class="nilai">${fmtHari(x.hari)} hari</span></div>
    <div class="label-nilai"><span>Lembur</span><span class="nilai">${fmtHari(x.lembur)} jam</span></div>
    <div class="label-nilai"><span>Upah kotor</span><span class="nilai">${rp(x.kotor)}</span></div>
    ${x.thr?`<div class="label-nilai"><span>THR (tambah)</span><span class="nilai">+${rp(x.thr)}</span></div>`:""}
    <div class="label-nilai"><span>Potong kasbon</span><span class="nilai">−${rp(x.kasbon)}</span></div>
    ${x.bpjs?`<div class="label-nilai"><span>Potongan BPJS Ketenagakerjaan</span><span class="nilai">−${rp(x.bpjs)}</span></div>`:""}
    <div class="label-nilai"><span><strong>Dibayar</strong></span><span class="nilai">${rp(x.dibayar)}</span></div>
   </div>`).join(""):'<p class="besar">Belum ada periode gajian di bulan ini — hitung gajian dulu.</p>'}
  <p>Per keahlian: ${Object.entries(r.perKeahlian).map(([k,v])=>`${esc(k)} ${rp(v)}`).join(" · ")||"-"}<br>
  <strong>Total kewajiban bulan ini: ${rp(r.totalKewajiban)}</strong></p>
  <button class="kecil sekunder" onclick="kirimWABulanan()">Kirim rekap bulanan via WhatsApp</button></div>`;}
window.kirimWABulanan=()=>{const filter=window._filterReguBayar||"";
  const r=rekapBulanan(proyekAktif,window._bulanRekap||hariIni().slice(0,7),filter);
  const teks=`Rekap gajian bulanan ${proyek().nama} — ${r.bulan}${filter?` (regu ${LABEL_BIDANG[filter]||filter})`:""}\n${labelPola()}\n`+
   r.baris.map(x=>`- ${x.nama} (${x.label||x.keahlian}): ${fmtHari(x.hari)} hari, lembur ${fmtHari(x.lembur)} jam, kotor ${rp(x.kotor)}${x.thr?`, THR +${rp(x.thr)}`:""}, kasbon -${rp(x.kasbon)}${x.bpjs?`, potongan BPJS -${rp(x.bpjs)}`:""}, dibayar ${rp(x.dibayar)}`).join("\n")+
   `\nTotal kewajiban: ${rp(r.totalKewajiban)}\nKasbon masih sisa: ${rp(r.kasbonSisa)}`;
  window.open("https://wa.me/?text="+encodeURIComponent(teks),"_blank");};
window.simpanPengaturanGajian=()=>{const p=proyek();if(!p)return;
  p.polaKerja=$("#setPolaKerja").value;p.modelLembur=$("#setModelLembur").value;
  p.uangMakanPerHari=+$("#setUangMakan").value||0;
  p.uangTransportPerHari=+$("#setUangTransport").value||0;
  p.tunjanganTerpisah=$("#setTunjanganTerpisah").value==="terpisah";
  simpan();toast(`Tersimpan: pengaturan gajian — ${labelPola()}`);render();};
window.hitungGajian=()=>{const per=hitungBayarMingguan(proyekAktif,$("#byTanggal").value);
  toast(`Tersimpan: gajian ${per.mingguMulai} s/d ${per.kerjaSelesai}, total bayar ${rp(per.totalKewajiban)}`);render();};
window.tambahKasbon=()=>{const j=+$("#kbJumlah").value||0;if(j<=0)return toast("Jumlah kasbon harus > 0");
  const hak=hakTerkumpul(proyekAktif,$("#kbPekerja").value);
  if(j>hak.plafon&&!confirm(`PERINGATAN plafon kasbon: hak terkumpul belum dibayar ${rp(hak.plafon)} `+
    `(hak ${rp(hak.hak)} − sudah dibayar ${rp(hak.dibayar)} − kasbon sisa ${rp(hak.kasbonSisa)}), `+
    `kasbon diminta ${rp(j)}. Tetap catat?`))return;
  tambahKasbonBaru({pekerjaId:$("#kbPekerja").value,tanggal:$("#kbTanggal").value,
   jumlah:j});toast(`Tersimpan: kasbon ${rp(j)}`);render();};
window.editKasbonUI=id=>{const k=S.kasbon.find(x=>x.id===id);if(!k)return;
  const jumlah=prompt(`Jumlah kasbon ${namaPekerja(k.pekerjaId)} (Rp):`,k.jumlah);
  if(jumlah==null)return;
  const hasil=editKasbon(id,{jumlah:+String(jumlah).replace(/[^0-9]/g,"")||0});
  toast(hasil?`Kasbon diubah, sisa ${rp(hasil.sisa)}`:"Jumlah kasbon harus lebih dari 0");render();};
window.hapusKasbonUI=id=>{const k=S.kasbon.find(x=>x.id===id);if(!k)return;
  if(!confirm(`Hapus kasbon ${rp(k.jumlah)} milik ${namaPekerja(k.pekerjaId)}? Sisa ${rp(k.sisa)} tidak akan dipotong lagi.`))return;
  hapusKasbon(id);toast("Kasbon dihapus");render();};
window.kirimWA=id=>{const per=S.periode.find(x=>x.id===id);
  const filter=window._filterReguBayar||"";
  const items=per.items.filter(i=>!filter
    ||(i.rincianPerBidang||[]).some(g=>g.bidang===filter)
    ||(i.bidang||S.pekerja.find(x=>x.id===i.pekerjaId)?.bidang||bidangDariKeahlian(i.keahlian))===filter);
  const teks=
  `Rekap gajian ${proyek().nama}\n${per.pola||labelPola()} · ${per.mingguMulai} s/d ${per.kerjaSelesai||tambahHari(per.mingguMulai,4)}, bayar ${per.tanggalBayar}${filter?` (regu ${LABEL_BIDANG[filter]||filter})`:""}\n`+
  items.map(i=>slipBarisWA(i)).join("\n")+
  `\nTotal kewajiban mandor: ${rp(filter?items.reduce((t,i)=>t+i.sisaBayar,0):per.totalKewajiban)}`;
  window.open("https://wa.me/?text="+encodeURIComponent(teks),"_blank");};
/* ---------- tampilan batch3 ---------- */
function vIntakeLahan(){if(peran()==="owner")return "";
  const daftar=S.intakeLahan.filter(x=>x.proyekId===proyekAktif);
  const edit=daftar.find(x=>x.id===window._editIntake);
  const angka=(id,label,nilai)=>`<label>${label}</label>
   <input id="${id}" type="number" step="any" min="0" value="${nilai??""}">`;
  return `<div class="kartu" id="intakeLahan"><h2>Ukur Lahan & Perkiraan Biaya Awal</h2>
  <p class="besar">Ukur 4 sisi tanah + garis diagonal dari sudut ke sudut.
  Luas dihitung dari dua segitiga. Catat juga batas tanah, banjir, dan akses
  masuk material.</p>
  ${internal()?`<details class="lipat" id="formIntake" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah data lahan":"➕ Catat lahan baru"}</summary>
   <label>Nama lahan / calon proyek</label>
   <input id="ilNama" value="${esc(edit?.nama||"")}" placeholder="mis. Tanah Pak Haji, gang sebelah">
   ${angka("ilAB","Sisi A-B (m)",edit?.sisiAB)}${angka("ilBC","Sisi B-C (m)",edit?.sisiBC)}
   ${angka("ilCD","Sisi C-D (m)",edit?.sisiCD)}${angka("ilDA","Sisi D-A (m)",edit?.sisiDA)}
   ${angka("ilDiagonal","Diagonal sudut ke sudut (m)",edit?.diagonal)}
   <label>Catatan batas tanah (patok, tetangga, sertifikat)</label>
   <textarea id="ilBatas" rows="2">${esc(edit?.catatanBatas||"")}</textarea>
   <label>Catatan banjir / genangan</label>
   <textarea id="ilBanjir" rows="2">${esc(edit?.catatanBanjir||"")}</textarea>
   <label>Catatan akses (jalan masuk truk, lebar gang)</label>
   <textarea id="ilAkses" rows="2">${esc(edit?.catatanAkses||"")}</textarea>
   <h3>Perkiraan biaya bangunan</h3>
   ${angka("ilHargaM2","Harga bangunan per m² (Rp, bisa diubah)",edit?.hargaPerM2??6000000)}
   ${angka("ilLuasBangunan","Luas bangunan rencana (m²)",edit?.luasBangunan)}
   ${angka("ilToleransi","Cadangan / toleransi (%)",edit?.toleransiPct??15)}
   <div class="baris-tombol">
    <button onclick="simpanIntakeUI()">${edit?"Simpan perubahan lahan":"➕ Simpan lahan"}</button>
    ${edit?'<button class="sekunder" onclick="window._editIntake=null;render()">Batal ubah</button>':""}
   </div></details>`:""}
  ${daftar.length?daftar.map(x=>{const h=hitungIntakeLahan(x);return `
   <div class="kartu-orang"><div class="nama-orang">${esc(x.nama)}</div>
   <div class="besar">Sisi ${x.sisiAB} / ${x.sisiBC} / ${x.sisiCD} / ${x.sisiDA} m ·
    diagonal ${x.diagonal} m</div>
   ${h.valid?`<div class="besar">Luas lahan <strong>${String(h.luasLahan).replace(".",",")} m²</strong>
     (segitiga 1 ${String(h.segitiga1).replace(".",",")} + segitiga 2 ${String(h.segitiga2).replace(".",",")} m²)</div>`
    :h.peringatan.map(w=>`<p class="peringatan">⚠️ ${esc(w)}</p>`).join("")}
   ${x.catatanBatas?`<div class="besar">Batas: ${esc(x.catatanBatas)}</div>`:""}
   ${x.catatanBanjir?`<div class="besar">Banjir: ${esc(x.catatanBanjir)}</div>`:""}
   ${x.catatanAkses?`<div class="besar">Akses: ${esc(x.catatanAkses)}</div>`:""}
   <h3>Ruang yang direncanakan</h3>
   ${(x.programRuang||[]).length?(x.programRuang||[]).map(r=>`
     <div class="riwayat-kartu"><span class="besar">${esc(r.nama)} — ${r.luas} m²</span>
     ${internal()?`<span class="baris-tombol">
      <button class="sekunder" onclick="editProgramRuangUI('${x.id}','${r.id}')">✏️ Ubah ruang</button>
      <button class="bahaya" onclick="hapusProgramRuangUI('${x.id}','${r.id}')">🗑 Hapus ruang</button>
     </span>`:""}</div>`).join("")
     :'<p class="besar">Belum ada ruang direncanakan.</p>'}
   <div class="besar">Total ruang rencana: <strong>${h.totalProgram} m²</strong></div>
   ${internal()?`<label>Nama ruang baru</label><input id="prNama_${x.id}" placeholder="mis. Kamar utama">
    <label>Luas ruang (m²)</label><input id="prLuas_${x.id}" type="number" step="any" min="0">
    <button class="tombol-besar" onclick="tambahProgramRuangUI('${x.id}')">➕ Tambah ruang</button>`:""}
   <div class="besar">Perkiraan biaya bangunan ${h.luasBangunan} m² × ${rp(h.hargaPerM2)}/m²:
    <strong>${rp(h.estimasiDasar)} s.d. ${rp(h.estimasiAtas)}</strong>
    (cadangan ${h.toleransiPct}%). Ini perkiraan awal, bukan RAB.</div>
   ${internal()?`<div class="baris-tombol">
    <button class="sekunder" onclick="window._editIntake='${x.id}';render();gulirKe('formIntake')">✏️ Ubah lahan</button>
    <button class="bahaya" onclick="hapusIntakeUI('${x.id}')">🗑 Hapus lahan</button>
   </div>`:""}</div>`;}).join("")
   :'<p class="besar">Belum ada data lahan di proyek ini.</p>'}
  </div>`;}
window.simpanIntakeUI=()=>{const data={nama:$("#ilNama").value,
   sisiAB:+$("#ilAB").value||0,sisiBC:+$("#ilBC").value||0,
   sisiCD:+$("#ilCD").value||0,sisiDA:+$("#ilDA").value||0,
   diagonal:+$("#ilDiagonal").value||0,catatanBatas:$("#ilBatas").value,
   catatanBanjir:$("#ilBanjir").value,catatanAkses:$("#ilAkses").value,
   hargaPerM2:+$("#ilHargaM2").value||0,luasBangunan:+$("#ilLuasBangunan").value||0,
   toleransiPct:+$("#ilToleransi").value||0};
  const hasil=window._editIntake?editIntakeLahan(window._editIntake,data)
    :tambahIntakeLahan(data);
  if(!hasil)return toast("Data lahan tidak ditemukan");
  const h=hitungIntakeLahan(hasil);window._editIntake=null;
  toast(h.valid?`Lahan tersimpan, luas ${h.luasLahan} m²`
    :"Lahan tersimpan, tapi ukuran segitiganya tidak masuk akal — cek meteran");
  render();};
window.hapusIntakeUI=id=>{const x=S.intakeLahan.find(v=>v.id===id);if(!x)return;
  if(!confirm(`Hapus data lahan "${x.nama}" beserta daftar ruangnya?`))return;
  hapusIntakeLahan(id);if(window._editIntake===id)window._editIntake=null;
  toast("Data lahan dihapus");render();};
window.tambahProgramRuangUI=intakeId=>{
  const ruang=tambahProgramRuang(intakeId,{nama:$("#prNama_"+intakeId).value,
    luas:+$("#prLuas_"+intakeId).value||0});
  if(!ruang)return toast("Isi nama ruang dan luasnya dulu");
  toast(`Ruang ${ruang.nama} ditambah`);render();};
window.editProgramRuangUI=(intakeId,ruangId)=>{
  const item=S.intakeLahan.find(x=>x.id===intakeId);
  const ruang=item?.programRuang?.find(r=>r.id===ruangId);if(!ruang)return;
  const nama=prompt("Nama ruang:",ruang.nama);if(nama==null)return;
  const luas=prompt("Luas ruang (m²):",ruang.luas);if(luas==null)return;
  const hasil=editProgramRuang(intakeId,ruangId,
    {nama,luas:+String(luas).replace(",",".")||0});
  toast(hasil?"Ruang diubah":"Luas ruang harus lebih dari 0");render();};
window.hapusProgramRuangUI=(intakeId,ruangId)=>{
  const item=S.intakeLahan.find(x=>x.id===intakeId);
  const ruang=item?.programRuang?.find(r=>r.id===ruangId);if(!ruang)return;
  if(!confirm(`Hapus ruang "${ruang.nama}" dari rencana?`))return;
  hapusProgramRuang(intakeId,ruangId);toast("Ruang dihapus");render();};

function vGalianTimbunan(){if(peran()==="owner")return "";
  const p=proyek();if(!p)return "";
  const segmen=S.galianTimbunan.filter(x=>x.proyekId===proyekAktif);
  const hargaM3=p.hargaGalianM3??harga("harga_galian_timbunan_m3");
  const h=hitungGalianTimbunan(segmen,hargaM3);
  const edit=segmen.find(x=>x.id===window._editSegmen);
  return `<div class="kartu" id="galianTimbunan"><h2>Hitung Galian & Timbunan</h2>
  <p class="besar">Bagi galian/timbunan jadi potongan-potongan. Tiap potongan:
  panjang × lebar × dalam. Total dan biayanya langsung keluar.</p>
  ${segmen.length?h.segmen.map(s=>`<div class="kartu-orang">
    <div class="nama-orang">${esc(s.nama)} (${s.jenis})</div>
    <div class="besar">${s.panjang} × ${s.lebar} × ${s.dalam} m =
     <strong>${String(s.volume).replace(".",",")} m³</strong></div>
    ${internal()?`<div class="baris-tombol">
     <button class="sekunder" onclick="window._editSegmen='${s.id}';render();gulirKe('formSegmen')">✏️ Ubah potongan</button>
     <button class="bahaya" onclick="hapusSegmenUI('${s.id}')">🗑 Hapus potongan</button>
    </div>`:""}</div>`).join("")
   :'<p class="besar">Belum ada potongan galian/timbunan.</p>'}
  ${internal()?`<details class="lipat" id="formSegmen" ${edit?"open":""}>
   <summary>${edit?"✏️ Ubah potongan":"➕ Tambah potongan galian/timbunan"}</summary>
   <label>Nama potongan</label><input id="gtNama" value="${esc(edit?.nama||"")}"
    placeholder="mis. Galian pondasi depan">
   <label>Jenis</label><select id="gtJenis">
    <option value="galian" ${edit?.jenis!=="timbunan"?"selected":""}>Galian (tanah digali)</option>
    <option value="timbunan" ${edit?.jenis==="timbunan"?"selected":""}>Timbunan (tanah diurug)</option></select>
   <label>Panjang (m)</label><input id="gtPanjang" type="number" step="any" min="0" value="${edit?.panjang??""}">
   <label>Lebar (m)</label><input id="gtLebar" type="number" step="any" min="0" value="${edit?.lebar??""}">
   <label>Dalam / tinggi urugan (m)</label><input id="gtDalam" type="number" step="any" min="0" value="${edit?.dalam??""}">
   <div class="baris-tombol">
    <button onclick="simpanSegmenUI()">${edit?"Simpan perubahan potongan":"➕ Tambah potongan"}</button>
    ${edit?'<button class="sekunder" onclick="window._editSegmen=null;render()">Batal ubah</button>':""}
   </div></details>
  <label>Harga galian/timbunan per m³ (Rp, ASUMSI bisa diubah)</label>
  <input id="gtHarga" type="number" min="0" value="${hargaM3}">
  <button class="tombol-besar" onclick="simpanHargaGalianUI()">Simpan harga & hitung ulang</button>`:""}
  <div class="besar">Total galian: <strong>${String(h.totalGalian).replace(".",",")} m³</strong> (${rp(h.biayaGalian)})<br>
   Total timbunan: <strong>${String(h.totalTimbunan).replace(".",",")} m³</strong> (${rp(h.biayaTimbunan)})<br>
   Selisih galian − timbunan: <strong>${String(h.selisih).replace(".",",")} m³</strong>
   ${h.selisih>0?"(tanah sisa perlu dibuang)":h.selisih<0?"(perlu tanah urug tambahan)":"(seimbang)"}<br>
   <strong>Total biaya: ${rp(h.totalBiaya)}</strong> (${rp(h.hargaPerM3)}/m³)</div>
  <button class="tombol-besar sekunder" onclick="kirimWAGalian()">Kirim hitungan via WhatsApp</button>
  </div>`;}
window.simpanSegmenUI=()=>{const data={nama:$("#gtNama").value,
   jenis:$("#gtJenis").value,panjang:+$("#gtPanjang").value||0,
   lebar:+$("#gtLebar").value||0,dalam:+$("#gtDalam").value||0};
  const hasil=window._editSegmen?editSegmenGalian(window._editSegmen,data)
    :tambahSegmenGalian(data);
  if(!hasil)return toast("Panjang, lebar, dan dalam harus lebih dari 0");
  window._editSegmen=null;toast("Potongan tersimpan");render();};
window.hapusSegmenUI=id=>{const s=S.galianTimbunan.find(x=>x.id===id);if(!s)return;
  if(!confirm(`Hapus potongan "${s.nama}"?`))return;
  hapusSegmenGalian(id);if(window._editSegmen===id)window._editSegmen=null;
  toast("Potongan dihapus");render();};
window.simpanHargaGalianUI=()=>{const p=proyek();if(!p)return;
  p.hargaGalianM3=Math.max(0,+$("#gtHarga").value||0);simpan();
  toast("Harga galian/timbunan tersimpan");render();};
window.kirimWAGalian=()=>{const p=proyek();if(!p)return;
  const h=hitungGalianTimbunan(
    S.galianTimbunan.filter(x=>x.proyekId===proyekAktif),
    p.hargaGalianM3??harga("harga_galian_timbunan_m3"));
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksGalianWA(h,p.nama)),"_blank");};

function vFotoProgress(){
  const semua=daftarFotoProgress(proyekAktif);
  const daftarPekerjaan=[...new Set(semua.map(f=>f.pekerjaan))];
  const filter=window._filterFotoProgress||"";
  const daftar=daftarFotoProgress(proyekAktif,filter);
  const pekerjaanRAB=[...new Set(S.rab.filter(r=>r.proyekId===proyekAktif)
    .map(r=>r.pekerjaan))];
  return `<div class="kartu" id="fotoProgress"><h2>Laporan Foto Pekerjaan (0% / 50% / 100%)</h2>
  <p class="besar">Foto tiap pekerjaan sebelum mulai (0%), tengah jalan (50%),
  dan selesai (100%). Tanggal + jam tercatat otomatis. Urutan galeri:
  tahap dulu, lalu waktu.</p>
  ${internal()?`<label>Nama pekerjaan</label>
   <input id="fpPekerjaan" list="fpDaftarPekerjaan" placeholder="mis. Pasang keramik ruang tamu">
   <datalist id="fpDaftarPekerjaan">${pekerjaanRAB.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
   <label>Tahap pekerjaan</label><select id="fpTahap">
    <option value="0">0% — sebelum mulai</option>
    <option value="50">50% — tengah jalan</option>
    <option value="100">100% — selesai</option></select>
   <label>Keterangan foto</label>
   <input id="fpKeterangan" placeholder="mis. tampak dari pintu depan">
   <label>📷 Ambil foto pakai kamera</label>
   <input type="file" accept="image/*" capture="environment" onchange="tambahFotoProgressUI(this)">
   <label>🖼️ Atau pilih foto dari galeri</label>
   <input type="file" accept="image/*" onchange="tambahFotoProgressUI(this)">
   <p class="redup">Foto dikecilkan maks 1280px, tersimpan lokal di HP ini, tidak diunggah.</p>`:
   '<p class="besar">Owner bisa melihat laporan foto ini. Yang menambah/mengubah: mandor/kontraktor.</p>'}
  <label>Tampilkan pekerjaan</label>
  <select id="fpFilter" onchange="window._filterFotoProgress=this.value;render()">
   <option value="">Semua pekerjaan</option>
   ${daftarPekerjaan.map(n=>`<option value="${esc(n)}" ${n===filter?"selected":""}>${esc(n)}</option>`).join("")}
  </select>
  ${daftar.length?`<div class="galeri">${daftar.map(f=>`<figure>
    <img src="${f.dataUrl}" alt="Foto ${esc(f.pekerjaan)} tahap ${f.tahap}%" loading="lazy">
    <figcaption><strong>${esc(f.pekerjaan)} — ${f.tahap}%</strong><br>
    ${f.keterangan?esc(f.keterangan)+"<br>":""}${fmtWaktuID(f.waktu||f.tanggal)}
    ${internal()?`<div class="baris-tombol">
     <button class="sekunder" onclick="editFotoProgressUI('${f.id}')">✏️ Ubah foto</button>
     <button class="bahaya" onclick="hapusFotoProgressUI('${f.id}')">🗑 Hapus foto</button>
    </div>`:""}</figcaption></figure>`).join("")}</div>`
   :'<p class="besar">Belum ada foto laporan untuk pilihan ini.</p>'}
  <button class="tombol-besar sekunder" onclick="cetakLaporan('foto-progress')">🖨️ Cetak laporan foto</button>
  </div>`;}
window.tambahFotoProgressUI=async input=>{const f=input.files[0];if(!f)return;
  const pekerjaan=$("#fpPekerjaan").value.trim();
  if(!pekerjaan)return toast("Isi nama pekerjaan dulu sebelum ambil foto");
  try{const dataUrl=await kompresFoto(f);
   const foto=tambahFotoProgress({pekerjaan,tahap:+$("#fpTahap").value,
     keterangan:$("#fpKeterangan").value,nama:f.name||"foto-progress",dataUrl});
   if(!foto)return toast("Foto gagal disimpan, cek nama pekerjaan & tahap");
   toast(`Foto ${foto.pekerjaan} ${foto.tahap}% tersimpan`);render();}
  catch(e){toast("Foto gagal diproses: "+e.message);}};
window.editFotoProgressUI=id=>{
  const f=S.foto.find(x=>x.id===id&&x.jenis==="progress");if(!f)return;
  const pekerjaan=prompt("Nama pekerjaan:",f.pekerjaan);if(pekerjaan==null)return;
  const tahap=prompt("Tahap (isi 0, 50, atau 100):",f.tahap);if(tahap==null)return;
  const keterangan=prompt("Keterangan foto:",f.keterangan||"");
  if(keterangan==null)return;
  const hasil=editFotoProgress(id,{pekerjaan,tahap:+tahap,keterangan});
  toast(hasil?"Foto laporan diubah":"Tahap harus 0, 50, atau 100");render();};
window.hapusFotoProgressUI=id=>{
  const f=S.foto.find(x=>x.id===id&&x.jenis==="progress");if(!f)return;
  if(!confirm(`Hapus foto "${f.pekerjaan}" tahap ${f.tahap}%?`))return;
  hapusFotoProgress(id);toast("Foto laporan dihapus");render();};

function vPemilihBidangTukang(){
  if(peran()!=="tukang")return "";
  const bidang=bidangTukangSaya();
  return `<div class="kartu"><h2>Bidang saya: Tukang ${esc(labelBidang(bidang))}</h2>
  <p class="besar">Pilih bidangmu sendiri. Bidang yang belum ada di daftar
  bisa diketik sendiri di bawah — tersimpan dan bisa dipakai buat pekerja
  dan tarif juga.</p>
  <label>Bidang tukang</label>
  <select id="bidangTukangPilih" onchange="pilihBidangTukang(this.value)">
   ${daftarBidang().map(b=>`<option value="${b}" ${b===bidang?"selected":""}>${esc(labelBidang(b))}</option>`).join("")}
  </select>
  <label>Bidang lain (ketik sendiri)</label>
  <input id="bidangCustomBaru" placeholder="mis. Kaca & Aluminium">
  <button class="tombol-besar" onclick="tambahBidangCustomUI()">➕ Tambah bidang ini</button>
  ${daftarBidangCustom().length?`<p class="besar">Bidang buatanmu:
   ${daftarBidangCustom().map(b=>`${esc(b.nama)}
    <button class="kecil sekunder" onclick="hapusBidangCustomUI('${b.id}')">Hapus</button>`).join(" · ")}</p>`:""}
  </div>`;}
window.pilihBidangTukang=bidang=>{aturPeranSaya("tukang",bidang);
  hasilKalkulator=null;window._klJenis=null;segarkanPemilihPeran();render();};
window.tambahBidangCustomUI=()=>{
  const input=$("#bidangCustomBaru")||$("#bidangCustomHeader");
  const baru=tambahBidangCustom(input?.value||"");
  if(!baru)return toast("Ketik nama bidangnya dulu");
  aturPeranSaya("tukang",baru.id);
  hasilKalkulator=null;window._klJenis=null;
  toast("Bidang "+baru.nama+" tersimpan, sekarang bidangmu");
  segarkanPemilihPeran();render();};
window.hapusBidangCustomUI=id=>{
  toast(hapusBidangCustom(id)?"Bidang custom dihapus"
    :"Tidak bisa dihapus: bidang ini sedang dipakai pekerja/peranmu");
  segarkanPemilihPeran();render();};
function vKalkulator(){const jenisPeran=peran(),keahlian=bidangTukangSaya();
  const daftar=Object.entries(KALKULATOR).filter(([k,v])=>jenisPeran!=="tukang"||v.keahlian.includes(keahlian));
  if(!daftar.length)return `<h1>Kalkulator</h1>${vPemilihBidangTukang()}
  <div class="kartu"><p class="besar">Belum ada kalkulator khusus bidang
  <strong>${esc(labelBidang(keahlian))}</strong>. Bidangmu tetap tersimpan
  dan bisa dipakai buat pekerja/tarif; hitungan lain di bawah tetap bisa
  dipakai.</p></div>
  ${vPenawaranCepat()}${vBetonMixer()}${vEstimasiCepat()}${vIntakeLahan()}${vGalianTimbunan()}${vDenah()}${vKonverter()}`;
  return `<h1>Kalkulator per Keahlian</h1>${vPemilihBidangTukang()}
  <div class="kartu"><label>Jenis pekerjaan</label><select id="klJenis" onchange="window._klJenis=this.value;hasilKalkulator=null;render()">
   ${daftar.map(([k,v])=>`<option value="${k}" ${k===(window._klJenis||daftar[0][0])?"selected":""}>${v.nama}</option>`).join("")}</select>
   <div id="klInput"></div><button onclick="jalankanKalkulator()">Hitung</button>
   <div id="klHasil">${hasilKalkulator?tabelHasilKalkulator(hasilKalkulator):""}</div></div>
  <p class="redup">Harga dari Katalog Harga Indonesia (menu Lainnya): patokan tengah riset pasar Indonesia
  (Jabodetabek, 12 Des 2026), rentang + sumber tampil di sana — ubah sesuai tokomu.</p>
  ${vPenawaranCepat()}${vBetonMixer()}${vEstimasiCepat()}${vIntakeLahan()}${vGalianTimbunan()}${vDenah()}${vKonverter()}`;}
function tabelHasilKalkulator(h){return `<h2>${esc(h.pekerjaan)} — ${h.volume} ${h.satuan}</h2>
  ${tabel(["Bahan","Teoritis","Beli kemasan","Biaya","Rumus"],h.bahan.map(b=>
   `<tr><td>${esc(b[0])}</td><td>${b[5]!=null?`${(+b[5]).toLocaleString("id-ID",{maximumFractionDigits:2})} ${esc(b[6]||b[2])}`:"-"}</td><td>${b[1]} ${esc(b[2])}</td><td class="kanan">${rp(b[3])}</td><td class="redup">${esc(b[4])}</td></tr>`).join(""))}
  <p>Material <strong>${rp(h.material)}</strong>${peran()==="owner"?"":` · Upah <strong>${rp(h.upah)}</strong>`} · Total <strong>${rp(h.total)}</strong>${h.perM2?` · Per m² <strong>${rp(h.perM2)}</strong>`:""}</p>
  <p class="redup">Sumber: ${esc(h.sumber)}</p>
  <div class="baris-tombol">
  ${internal()?`<button class="sekunder" onclick="kalkulatorKeRAB()">Masukkan ke RAB + daftar belanja</button>`:""}
  <button class="sekunder" onclick="kirimWAKalkulator()">Kirim hasil via WhatsApp</button></div>`;}
window.kirimWAKalkulator=()=>{if(!hasilKalkulator)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksKalkulatorWA(hasilKalkulator,proyek()?.nama)),"_blank");};
window.jalankanKalkulator=()=>{const jenis=$("#klJenis").value;window._klJenis=jenis;
  const params=paramsKalkulator(jenis);
  hasilKalkulator=KALKULATOR[jenis].hitung(params);$("#klHasil").innerHTML=tabelHasilKalkulator(hasilKalkulator);};
window.kalkulatorKeRAB=()=>{if(!hasilKalkulator)return;const h=hasilKalkulator;
  S.rab.push({id:uid(),proyekId:proyekAktif,kategori:"lainnya",pekerjaan:h.pekerjaan,
   satuan:h.satuan,volume:h.volume,total:h.total,sumber:h.sumber,
   bahan:h.bahan,material:h.material,upah:h.upah});simpan();toast("Masuk RAB + daftar belanja");};
const NILAI_AWAL_INPUT={sisi_plester:2,lebar_atas:0.30,lebar_bawah:0.70,tinggi:0.80,harga_m3:854250,
 p_kolom:0.30,l_kolom:0.30,tinggi_kolom:3.5,jumlah_kolom:10,
 titik_bersih:4,titik_kotor:3,panjang_ruang:4,lebar_ruang:3,jumlah_ruangan:1,
 pipa_per_unit:5,panjang_total:120,kusen_pintu:1,kusen_jendela:2,daun_pintu:1,
 panjang_las:5,tinggi_las:3,
 wastage_pct:0.05,lapis:2,plamir_kg_m2:0.15,jarak_x_mm:150,jarak_y_mm:200,lapis:1,tebal_cm:12};
const PILIHAN_AWAL_INPUT={ukuran:"60x60",dia_x_mm:"10",dia_y_mm:"8",
 daya_sebar:"11",plamir:"ya",diameter_besi:"10",jenis_las:"kanopi",
 penutup_las:"spandek"};
function isiInputKalkulator(){const el=$("#klJenis");if(!el)return;const jenis=el.value;window._klJenis=jenis;
  $("#klInput").innerHTML=KALKULATOR[jenis].input.map(([k,label,tipe,opsi])=>tipe==="select"
   ?`<label>${label}</label><select id="kl_${k}">${opsi.map(([v,t])=>`<option value="${v}" ${String(v)===(PILIHAN_AWAL_INPUT[k]||"")?"selected":""}>${t}</option>`).join("")}</select>`
   :`<label>${label}</label><input id="kl_${k}" type="number" step="any" value="${NILAI_AWAL_INPUT[k]??""}">`).join("");}
function paramsKalkulator(jenis){const params={};
  KALKULATOR[jenis].input.forEach(([k,,tipe])=>{const el=$("#kl_"+k);
   params[k]=tipe==="select"?el.value:(+el.value||0);});return params;}


/* ---------- konverter satuan lengkap  ---------- */
const SATUAN={
 "Panjang / lebar / tinggi / tebal":{mm:0.001,cm:0.01,m:1,km:1000,inci:0.0254,"kaki (ft)":0.3048,yard:0.9144},
 "Luas":{"cm²":0.0001,"m²":1,are:100,hektare:10000,"ft²":0.09290304},
 "Volume":{"cm³":0.001,liter:1,"m³":1000,"ft³":28.316846592},
 "Berat":{gram:0.001,kg:1,kuintal:100,ton:1000,"sak semen (50 kg)":50},
 "Debit air":{"liter/menit":1,"liter/detik":60,"m³/jam":16.6666667},
 "Daya listrik":{watt:1,kW:1000,PK:735.5},
 "Tekanan":{bar:1,psi:0.0689476,"kg/cm²":0.980665,kPa:0.01},
 "Kemiringan atap/tangga (rasio)":{"%":1,"per mil (‰)":0.1},
};
function vKonverter(){const kat=window._katSatuan||Object.keys(SATUAN)[0];
  const units=Object.keys(SATUAN[kat]);
  return `<div class="kartu"><h2>Konverter Satuan Lengkap</h2>
  <label>Kategori</label><select id="stKat" onchange="window._katSatuan=this.value;render()">
   ${Object.keys(SATUAN).map(k=>`<option ${k===kat?"selected":""}>${k}</option>`).join("")}</select>
  <label>Nilai</label><input id="stNilai" type="number" step="any" value="1">
  <label>Dari satuan</label><select id="stDari">${units.map(u=>`<option>${u}</option>`).join("")}</select>
  <label>Ke satuan</label><select id="stKe">${units.map((u,i)=>`<option ${i===Math.min(2,units.length-1)?"selected":""}>${u}</option>`).join("")}</select>
  <button onclick="konversiSatuan()">Konversi</button><div id="stHasil"></div>
  <p class="redup">Panjang/lebar/tinggi, luas, volume, berat, debit, daya, tekanan, kemiringan. Sudut: derajat kemiringan = atan(persen/100). Jumlah beli: pcs, lembar, batang, dus, roll, set, titik — dibulatkan ke atas di kalkulator.</p></div>`;}
window.konversiSatuan=()=>{const kat=$("#stKat").value,nilai=parseFloat($("#stNilai").value)||0;
  const dari=$("#stDari").value,ke=$("#stKe").value;
  const hasil=nilai*SATUAN[kat][dari]/SATUAN[kat][ke];
  const semua=Object.entries(SATUAN[kat]).map(([u,f])=>`<tr><td>${u}</td><td class="kanan">${(nilai*SATUAN[kat][dari]/f).toLocaleString("id-ID",{maximumFractionDigits:6})}</td></tr>`).join("");
  $("#stHasil").innerHTML=`<p><strong>${nilai.toLocaleString("id-ID")} ${dari} = ${hasil.toLocaleString("id-ID",{maximumFractionDigits:6})} ${ke}</strong></p>${tabel(["Satuan","Nilai"],semua)}`;};

/* ---------- daftar belanja gabungan (P0 riset) ---------- */
const KEMASAN_BELI={ // satuan beli -> [isi per kemasan dalam satuan teoritis, satuan teoritis]
 "sak":[50,"kg"],"lembar":[1,"lembar"],"batang":null,"dus":[1,"dus"],"bh":[1,"bh"],"pcs":[1,"pcs"]};
function daftarBelanja(proyekId){return daftarBelanjaItems(S.rab.filter(r=>r.proyekId===proyekId));}
function daftarBelanjaItems(items){
  const gabung={};let tanpaBahan=0;
  items.forEach(item=>{
    if(!item.bahan||!item.bahan.length){tanpaBahan++;return;}
    item.bahan.forEach(b=>{let [nama,beli,satuanBeli,biaya,,teoritis,satuanTeoritis]=b;
      if(nama.startsWith("Semen"))nama="Semen"; // semen bata+beton gabung satu baris
      const kunci=nama+"|"+satuanBeli;
      const g=gabung[kunci]=gabung[kunci]||{nama,satuanBeli,satuanTeoritis:satuanTeoritis||satuanBeli,
        teoritis:0,beli:0,biaya:0,hargaSatuan:beli?biaya/beli:0};
      g.teoritis+=teoritis!=null?teoritis:beli; g.beli+=beli; g.biaya+=biaya;
      if(beli)g.hargaSatuan=biaya/beli;});});
  const baris=Object.values(gabung).map(g=>{
    // gabung dulu baru bulatkan kemasan: semen kg->sak, hollow/kanal/reng m->batang
    if(g.satuanBeli==="sak"&&g.satuanTeoritis==="kg"){
      g.beli=Math.ceil(g.teoritis/50); g.biaya=g.beli*harga("semen_sak");}
    else if(g.satuanBeli==="batang"&&g.satuanTeoritis==="m"){
      // panjang batang beda per bahan: besi tulangan 12 m, hollow
      // galvanis/kanal/reng 6 m, hollow plafon/kaso/pipa PVC 4 m
      const namaKecil=g.nama.toLowerCase();
      const panjang=/besi tulangan/.test(namaKecil)?12
        :/galvanis|kanal|reng/.test(namaKecil)?6
        :/hollow|kaso|pvc/.test(namaKecil)?4:6;
      g.beli=Math.ceil(g.teoritis/panjang); g.biaya=g.beli*g.hargaSatuan;}
    else if(g.satuanBeli==="kaleng"&&g.satuanTeoritis==="liter"){
      g.beli=Math.ceil(g.teoritis/5); g.biaya=g.beli*g.hargaSatuan;}
    else if(["lembar","bh","pcs","dus","kg","m","unit","set","kaleng"].includes(g.satuanBeli)){
      g.beli=Math.ceil(g.beli); g.biaya=g.beli*g.hargaSatuan;}
    g.teoritis=+g.teoritis.toFixed(2); return g;})
    .sort((a,b)=>a.nama.localeCompare(b.nama));
  return {baris,tanpaBahan,totalBiaya:baris.reduce((s,g)=>s+g.biaya,0)};}
function vDaftarBelanja(){const d=daftarBelanja(proyekAktif);
  return `<h2>Daftar belanja gabungan</h2>
  ${d.tanpaBahan?`<p class="redup">${d.tanpaBahan} item RAB tanpa rincian bahan (input manual lama) tidak ikut daftar ini.</p>`:""}
  ${d.baris.length?tabel(["✓","Bahan","Kebutuhan teoritis","Beli kemasan","Biaya"],
   d.baris.map(g=>{const kunci=proyekAktif+"|"+g.nama+"|"+g.satuanBeli;
    return `<tr><td><input type="checkbox" ${S.belanjaDicek[kunci]?"checked":""}
     onchange="centangBelanja('${kunci.replace(/'/g,"\\'")}',this.checked)"></td>
     <td>${esc(g.nama)}</td>
     <td>${g.teoritis.toLocaleString("id-ID")} ${esc(g.satuanTeoritis)}</td>
     <td><strong>${g.beli.toLocaleString("id-ID")} ${esc(g.satuanBeli)}</strong></td>
     <td class="kanan">${rp(g.biaya)}</td></tr>`;}).join("")):'<p class="redup">Belum ada bahan — masukkan hasil kalkulator ke RAB dulu.</p>'}
  <p><strong>Total belanja material: ${rp(d.totalBiaya)}</strong></p>
  <button class="kecil sekunder" onclick="kirimWABelanja()">Kirim daftar belanja via WhatsApp</button>
  <button class="kecil sekunder" onclick="cetakBelanja()">Cetak daftar belanja</button>`;}
window.centangBelanja=(kunci,cek)=>{S.belanjaDicek[kunci]=cek;simpan();};
function teksBelanja(){const d=daftarBelanja(proyekAktif);
  return `Daftar belanja ${proyek().nama}\n`+d.baris.map(g=>
   `- ${g.nama}: kebutuhan ${g.teoritis} ${g.satuanTeoritis}, beli ${g.beli} ${g.satuanBeli} (${rp(g.biaya)})`).join("\n")+
   `\nTotal: ${rp(d.totalBiaya)}`;}
window.kirimWABelanja=()=>window.open("https://wa.me/?text="+encodeURIComponent(teksBelanja()),"_blank");
window.cetakBelanja=()=>{const w=window.open("","_blank");if(!w)return toast("Popup diblokir browser");
  w.document.write(`<title>Daftar belanja</title><pre style="font-family:sans-serif;font-size:18px">${esc(teksBelanja())}</pre>`);
  w.document.close();w.focus();w.print();};


/* ---------- denah ruangan -> material -> biaya (kontrak denah_engine v1.2) ---------- */
const PERINGATAN_DENAH=[
 "Upah borongan = ASUMSI bisa diubah di Katalog Harga Indonesia. Metode AHSP-OH bisa berbeda jauh (contoh dinding ±Rp263.300/m² via OH vs ±Rp95.000/m² borongan ASUMSI mesin) — kalibrasi upah sebelum RAB ke klien.",
 "Bata 70 bh/m² berlaku bata standar ±22×11×5 cm; bata lokal beda ukuran = koefisien berubah.",
 "Bahan mentah semua ruangan digabung dulu, pembulatan beli kemasan hanya sekali di total (kontrak denah_engine v1.2)."];
function peringatanSumber(r){
  if(r.sumberDimensi==="kamera")return `⚠ CEK METERAN — dimensi "${r.nama}" dari kamera: ukur ulang pakai meteran sebelum RAB ke klien.`;
  if(r.sumberDimensi==="foto-denah")return `⚠ Dimensi "${r.nama}" dari foto denah: cek skala gambar terhadap ukuran asli di lapangan.`;
  return null;}
function hitungRuangan(r){
  const lantai=+(r.panjang*r.lebar).toFixed(2),keliling=2*(r.panjang+r.lebar);
  const bukaan=(r.pintu||0)*(r.lebarPintu||0.9)*(r.tinggiPintu||2.1)
    +(r.jendela||0)*(r.lebarJendela||1.2)*(r.tinggiJendela||1.2);
  const dindingKotor=keliling*r.tinggi,dindingBersih=+Math.max(0,dindingKotor-bukaan).toFixed(2);
  const jenis=r.jenisDinding||"hebel_10",[unitM2,semenSpesi,pasirSpesi,namaUnit]=JENIS_DINDING[jenis];
  const sisi=r.sisiPlester||2,plafon=r.plafon||"gypsum";
  const ukuran=r.ukuranKeramik||"60x60",[keping,luasKeping]=KERAMIK_DUS[ukuran];
  const mentah=[
    [namaUnit,+(unitM2*dindingBersih*1.05).toFixed(2),"bh"],
    ["Semen (pasang+plester+acian)",+((semenSpesi+6.24*sisi+3.25*sisi)*dindingBersih).toFixed(2),"kg"],
    ["Pasir",+((pasirSpesi+0.024*sisi)*dindingBersih).toFixed(2),"m3"]];
  if(plafon!=="tidak"){
    mentah.push(["Rangka hollow",+(3.33*lantai+keliling).toFixed(2),"m"],
      [plafon==="pvc"?"Sekrup klip PVC":"Sekrup gypsum",lantai*(plafon==="pvc"?8:15),"pcs"]);
    if(plafon==="gypsum")mentah.push(["Compound (joint only)",+(0.35*lantai).toFixed(2),"kg"],
      ["Board gypsum",+(lantai/2.88*1.04).toFixed(2),"lembar"]);
    else mentah.push(["Panel PVC",+(lantai/0.8*1.05).toFixed(2),"lembar"]);
    mentah.push(["Lis plafon",+(keliling*1.05).toFixed(2),"m"]);}
  mentah.push([`Keramik ${ukuran}`,+(lantai*1.05/(keping*luasKeping)).toFixed(2),"dus"]);
  if(r.catDinding!==false)mentah.push(["Cat dinding (primer+top)",+(dindingBersih*0.27).toFixed(2),"liter"]);
  if(r.catPlafon!==false&&plafon!=="tidak")mentah.push(["Cat plafon (primer+top)",+(lantai*0.27).toFixed(2),"liter"]);
  if(r.lampu||r.stopkontak)mentah.push(
    ["Kabel NYM 2x1,5",8*(r.lampu||0),"m"],["Kabel NYM 3x2,5",8*(r.stopkontak||0),"m"],
    ["Conduit",4*((r.lampu||0)+(r.stopkontak||0)),"m"]);
  return {ruangan:r,lantai,keliling,bukaan:+bukaan.toFixed(2),
    dindingKotor:+dindingKotor.toFixed(2),dindingBersih,plafon:lantai,mentah,
    terkonfirmasi:r.terkonfirmasi===true};}
function gabunganDenah(proyekId){
  const hasil=S.ruangan.filter(r=>r.proyekId===proyekId).map(hitungRuangan);
  const belum=hasil.filter(h=>!h.terkonfirmasi);
  const peringatan=[...PERINGATAN_DENAH,
    ...hasil.map(h=>peringatanSumber(h.ruangan)).filter(Boolean)];
  const kosong={hasil,belum,peringatan,items:[],belanja:daftarBelanjaItems([]),
    lantai:+hasil.reduce((x,h)=>x+h.lantai,0).toFixed(2),
    dindingBersih:+hasil.reduce((x,h)=>x+h.dindingBersih,0).toFixed(2),
    material:0,upah:0,total:0};
  if(!hasil.length||belum.length)return kosong; // dimensi wajib terkonfirmasi (denah_engine)
  const grup={};const tambah=(kunci,luas,keliling=0)=>{const g=grup[kunci]=grup[kunci]||{luas:0,keliling:0};
    g.luas+=luas;g.keliling+=keliling;};
  let catDinding=0,catPlafon=0,lampu=0,stopkontak=0;
  hasil.forEach(h=>{const r=h.ruangan;
    tambah(`dinding|${r.jenisDinding||"hebel_10"}|${r.sisiPlester||2}`,h.dindingBersih);
    if((r.plafon||"gypsum")!=="tidak")tambah(`plafon|${r.plafon||"gypsum"}`,h.lantai,h.keliling);
    tambah(`keramik|${r.ukuranKeramik||"60x60"}|${r.hargaDus||0}`,h.lantai);
    if(r.catDinding!==false)catDinding+=h.dindingBersih;
    if(r.catPlafon!==false&&(r.plafon||"gypsum")!=="tidak")catPlafon+=h.lantai;
    lampu+=r.lampu||0;stopkontak+=r.stopkontak||0;});
  const items=[];
  Object.entries(grup).forEach(([kunci,g])=>{const [jenis,a,b]=kunci.split("|");
    let item;
    if(jenis==="dinding")item=KALKULATOR.dinding_bata.hitung({luas_m2:+g.luas.toFixed(2),jenis:a,sisi_plester:+b});
    else if(jenis==="plafon")item=KALKULATOR[a==="pvc"?"plafon_pvc":"plafon_gypsum"]
      .hitung({luas_m2:+g.luas.toFixed(2),keliling_m:+g.keliling.toFixed(2)});
    else item=KALKULATOR.keramik.hitung({luas_m2:+g.luas.toFixed(2),ukuran:a,wastage_pct:0.05,harga_dus:+b||0});
    item.pekerjaan=`Denah gabungan — ${item.pekerjaan}`;items.push(item);});
  if(catDinding>0){const i=KALKULATOR.cat_primer_top.hitung({luas_m2:+catDinding.toFixed(2),bagian:"dinding"});
    i.pekerjaan=`Denah gabungan — ${i.pekerjaan}`;items.push(i);}
  if(catPlafon>0){const i=KALKULATOR.cat_primer_top.hitung({luas_m2:+catPlafon.toFixed(2),bagian:"plafon"});
    i.pekerjaan=`Denah gabungan — ${i.pekerjaan}`;items.push(i);}
  if(lampu||stopkontak){const i=KALKULATOR.listrik.hitung({n_lampu:lampu,n_stopkontak:stopkontak});
    i.pekerjaan=`Denah gabungan — ${i.pekerjaan}`;items.push(i);}
  return {...kosong,items,belanja:daftarBelanjaItems(items),
    material:items.reduce((x,i)=>x+i.material,0),upah:items.reduce((x,i)=>x+i.upah,0),
    total:items.reduce((x,i)=>x+i.total,0)};}
function vDenah(){const g=gabunganDenah(proyekAktif),edit=S.ruangan.find(r=>r.id===window._editRuangan);
  const fotoDenah=S.foto.filter(f=>f.proyekId===proyekAktif&&f.jenis==="denah");
  const v=(k,d)=>edit&&edit[k]!==undefined?edit[k]:d;
  return `<div class="kartu"><h2>Denah Ruangan → Material → Biaya</h2>
  <p class="redup">Kontrak denah_engine v1.2: dimensi <strong>wajib terkonfirmasi meteran</strong>,
  bahan mentah semua ruangan digabung dulu baru dibulatkan beli sekali.
  Foto denah/kamera hanya acuan — ukuran tetap kamu yang konfirmasi.</p>
  ${vBantuUkurDenah(fotoDenah)}
  <div class="denah-wrap"><div class="denah-form">
  <label>Nama ruangan</label><input id="dnNama" value="${esc(v("nama",""))}" placeholder="mis. Ruang tamu">
  <label>Panjang (m)</label><input id="dnPanjang" type="number" step="any" value="${v("panjang","")}">
  <label>Lebar (m)</label><input id="dnLebar" type="number" step="any" value="${v("lebar","")}">
  <label>Tinggi dinding (m)</label><input id="dnTinggi" type="number" step="any" value="${v("tinggi",3)}">
  <label>Jumlah pintu</label><input id="dnPintu" type="number" value="${v("pintu",1)}">
  <label>Ukuran pintu lebar×tinggi (m)</label>
  <input id="dnLebarPintu" type="number" step="any" value="${v("lebarPintu",0.9)}">
  <input id="dnTinggiPintu" type="number" step="any" value="${v("tinggiPintu",2.1)}">
  <label>Jumlah jendela</label><input id="dnJendela" type="number" value="${v("jendela",1)}">
  <label>Ukuran jendela lebar×tinggi (m)</label>
  <input id="dnLebarJendela" type="number" step="any" value="${v("lebarJendela",1.2)}">
  <input id="dnTinggiJendela" type="number" step="any" value="${v("tinggiJendela",1.2)}">
  <label>Jenis dinding</label><select id="dnJenis">${Object.entries(JENIS_DINDING)
    .map(([k,val])=>`<option value="${k}" ${k===v("jenisDinding","hebel_10")?"selected":""}>${val[3]}</option>`).join("")}</select>
  <label>Plafon</label><select id="dnPlafon">${[["gypsum","Gypsum"],["pvc","PVC"],["tidak","Tidak ada"]]
    .map(([k,t])=>`<option value="${k}" ${k===v("plafon","gypsum")?"selected":""}>${t}</option>`).join("")}</select>
  <label>Ukuran keramik (cm)</label><select id="dnKeramik">${Object.keys(KERAMIK_DUS)
    .map(k=>`<option ${k===v("ukuranKeramik","60x60")?"selected":""}>${k}</option>`).join("")}</select>
  <label>Harga keramik/dus (Rp, kosong = katalog/asumsi ukuran)</label>
  <input id="dnHargaDus" type="number" value="${v("hargaDus","")||""}">
  <label>Titik lampu / stopkontak</label>
  <input id="dnLampu" type="number" value="${v("lampu",0)}">
  <input id="dnStopkontak" type="number" value="${v("stopkontak",0)}">
  <label><input id="dnCatDinding" type="checkbox" ${v("catDinding",true)?"checked":""}> Cat dinding (primer + top coat)</label>
  <label><input id="dnCatPlafon" type="checkbox" ${v("catPlafon",true)?"checked":""}> Cat plafon (primer + top coat)</label>
  <label>Sumber dimensi</label><select id="dnSumber">${[["manual","Manual (meteran)"],
    ["kamera","Kamera (wajib cek meteran)"],["foto-denah","Foto denah (cek skala)"]]
    .map(([k,t])=>`<option value="${k}" ${k===v("sumberDimensi","manual")?"selected":""}>${t}</option>`).join("")}</select>
  <label><input id="dnKonfirmasi" type="checkbox" ${v("terkonfirmasi",false)?"checked":""}>
  ✅ Saya konfirmasi dimensi ini sudah dicek pakai meteran (wajib)</label>
  <button onclick="simpanRuangan()">${edit?"Simpan perubahan ruangan":"Tambah ruangan"}</button>
  ${edit?'<button class="sekunder" onclick="window._editRuangan=null;render()">Batal edit</button>':""}
  </div><div class="denah-foto"><strong>Foto denah (acuan ukur)</strong>
  ${fotoDenah.length?fotoDenah.map(f=>`<figure><img src="${f.dataUrl}" alt="Foto denah ${esc(f.nama)}">
    <figcaption>${esc(f.nama)} · ${f.tanggal}
    <button class="kecil sekunder" onclick="hapusFoto('${f.id}')">Hapus</button></figcaption></figure>`).join("")
    :'<p class="redup">Belum ada foto denah proyek ini.</p>'}
  ${inputFoto("denah")}</div></div>
  ${g.belum.length?`<p class="peringatan">⛔ ${g.belum.length} ruangan belum terkonfirmasi meteran
   (${g.belum.map(h=>esc(h.ruangan.nama)).join(", ")}) — gabungan, daftar belanja, dan RAB
   ditahan sampai dimensi dikonfirmasi. Edit ruangan lalu centang konfirmasi meteran.</p>`:""}
  ${g.hasil.map(h=>`<h3>${esc(h.ruangan.nama)} ${h.terkonfirmasi?"✅":"⛔ belum terkonfirmasi"}</h3>
   <p class="redup">Lantai/plafon ${h.lantai} m² · keliling ${h.keliling} m ·
   dinding kotor ${h.dindingKotor} m² − bukaan ${h.bukaan} m² = <strong>bersih ${h.dindingBersih} m²</strong> ·
   sumber: ${esc(h.ruangan.sumberDimensi||"manual")}</p>
   ${tabel(["Bahan mentah ruangan","Jumlah","Satuan"],
     h.mentah.map(m=>`<tr><td>${esc(m[0])}</td><td>${m[1].toLocaleString("id-ID")}</td><td>${esc(m[2])}</td></tr>`).join(""))}
   ${internal()?`<button class="kecil sekunder" onclick="editRuangan('${h.ruangan.id}')">Edit</button>
   <button class="kecil sekunder" onclick="hapusRuangan('${h.ruangan.id}')">Hapus</button>`:""}`).join("")}
  ${g.items.length?`<h3>Gabungan ${g.hasil.length} ruangan (agregasi mentah, bulat beli sekali)</h3>
   <p>Lantai total ${g.lantai} m² · dinding bersih ${g.dindingBersih} m² ·
   material ${rp(g.material)}${peran()==="owner"?"":` · upah borongan (ASUMSI bisa diubah) ${rp(g.upah)}`} ·
   <strong>total ${rp(g.total)}</strong></p>
   ${tabel(["Pekerjaan","Volume","Material",...(peran()==="owner"?[]:["Upah"]),"Total"],
     g.items.map(i=>`<tr><td>${esc(i.pekerjaan)}</td><td>${i.volume} ${esc(i.satuan)}</td>
      <td class="kanan">${rp(i.material)}</td>${peran()==="owner"?"":`<td class="kanan">${rp(i.upah)}</td>`}
      <td class="kanan"><strong>${rp(i.total)}</strong></td></tr>`).join(""))}
   <h3>Daftar belanja total denah</h3>
   ${tabel(["Bahan","Kebutuhan teoritis","Beli kemasan","Biaya"],
     g.belanja.baris.map(b=>`<tr><td>${esc(b.nama)}</td>
      <td>${b.teoritis.toLocaleString("id-ID")} ${esc(b.satuanTeoritis)}</td>
      <td><strong>${b.beli.toLocaleString("id-ID")} ${esc(b.satuanBeli)}</strong></td>
      <td class="kanan">${rp(b.biaya)}</td></tr>`).join(""))}
   <p><strong>Total belanja material denah: ${rp(g.belanja.totalBiaya)}</strong></p>
   ${g.peringatan.map(w=>`<p class="peringatan">⚠ ${esc(w)}</p>`).join("")}
   ${internal()?`<button onclick="denahKeRAB()">Masukkan gabungan denah ke RAB</button>
   <button class="sekunder" onclick="kirimWADenah()">Kirim ringkasan via WhatsApp</button>`:""}`:""}
  </div>`;}
window.simpanRuangan=()=>{const r={id:window._editRuangan||uid(),proyekId:proyekAktif,
   nama:$("#dnNama").value.trim()||"Ruangan",panjang:+$("#dnPanjang").value||0,
   lebar:+$("#dnLebar").value||0,tinggi:+$("#dnTinggi").value||3,
   pintu:+$("#dnPintu").value||0,jendela:+$("#dnJendela").value||0,
   lebarPintu:+$("#dnLebarPintu").value||0.9,tinggiPintu:+$("#dnTinggiPintu").value||2.1,
   lebarJendela:+$("#dnLebarJendela").value||1.2,tinggiJendela:+$("#dnTinggiJendela").value||1.2,
   jenisDinding:$("#dnJenis").value,ukuranKeramik:$("#dnKeramik").value,
   hargaDus:+$("#dnHargaDus").value||0,plafon:$("#dnPlafon").value,
   lampu:+$("#dnLampu").value||0,stopkontak:+$("#dnStopkontak").value||0,
   catDinding:$("#dnCatDinding").checked,catPlafon:$("#dnCatPlafon").checked,
   sumberDimensi:$("#dnSumber").value,terkonfirmasi:$("#dnKonfirmasi").checked};
  if(r.panjang<=0||r.lebar<=0)return toast("Panjang & lebar ruangan wajib > 0");
  if(!r.terkonfirmasi)return toast("Centang konfirmasi meteran dulu — dimensi wajib terkonfirmasi");
  if(window._editRuangan)ubahRuangan(window._editRuangan,r);
  else tambahRuangan(r);
  window._editRuangan=null;toast("Ruangan tersimpan");render();};
window.editRuangan=id=>{window._editRuangan=id;render();};
window.hapusRuangan=id=>{const r=S.ruangan.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Hapus ruangan "${r.nama}" dari denah? Item RAB yang sudah dimasukkan tidak ikut hilang.`))return;
  hapusRuanganBaru(id);
  if(window._editRuangan===id)window._editRuangan=null;
  toast("Ruangan dihapus");render();};
window.denahKeRAB=()=>{const g=gabunganDenah(proyekAktif);
  if(g.belum.length)return toast("Dimensi belum terkonfirmasi meteran — RAB ditahan");
  if(!g.items.length)return;
  g.items.forEach(i=>S.rab.push({id:uid(),proyekId:proyekAktif,
   kategori:i.pekerjaan.includes("Dinding")?"struktur":"finishing",
   pekerjaan:i.pekerjaan,satuan:i.satuan,volume:i.volume,total:i.total,sumber:i.sumber,
   bahan:i.bahan,material:i.material,upah:i.upah}));
  simpan();toast(`${g.items.length} item denah gabungan masuk RAB + daftar belanja`);};
window.kirimWADenah=()=>{const g=gabunganDenah(proyekAktif);
  const teks=`Denah ${proyek().nama} — ${g.hasil.length} ruangan (agregasi mentah, bulat beli sekali)\n`+
   g.hasil.map(h=>`- ${h.ruangan.nama}: lantai ${h.lantai} m², dinding bersih ${h.dindingBersih} m²`).join("\n")+
   `\nBelanja material: ${rp(g.belanja.totalBiaya)}\nTotal material+upah borongan (ASUMSI): ${rp(g.total)}\n`+
   g.peringatan.map(w=>"⚠ "+w).join("\n");
  window.open("https://wa.me/?text="+encodeURIComponent(teks),"_blank");};

/* ---------- kamera / foto lokal  ---------- */
function hitungDimensiFoto(w,h,maks=1280){const skala=Math.min(1,maks/Math.max(w,h));
  return {lebar:Math.round(w*skala),tinggi:Math.round(h*skala)};}
function inputFoto(jenis){return `<label>📷 Foto ${jenis} pakai kamera</label>
  <input type="file" accept="image/*" capture="environment" onchange="tambahFoto(this,'${jenis}')">
  <label>🖼️ Atau pilih dari galeri</label>
  <input type="file" accept="image/*" onchange="tambahFoto(this,'${jenis}')">
  <p class="redup">Foto dikecilkan maks 1280px, tersimpan lokal di HP ini (IndexedDB),
  tidak diunggah ke mana pun.</p>`;}
window.tambahFoto=async(input,jenis)=>{const f=input.files[0];if(!f)return;
  try{const dataUrl=await kompresFoto(f);
   S.foto.push({id:uid(),proyekId:proyekAktif,jenis,nama:f.name||("foto-"+jenis),
    tanggal:hariIni(),dataUrl});
   simpan();toast("Foto tersimpan lokal");render();}
  catch(e){toast("Foto gagal diproses: "+e.message);}};
function kompresFoto(file){return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{try{const d=hitungDimensiFoto(img.naturalWidth,img.naturalHeight);
    const c=document.createElement("canvas");c.width=d.lebar;c.height=d.tinggi;
    c.getContext("2d").drawImage(img,0,0,d.lebar,d.tinggi);
    URL.revokeObjectURL(url);resolve(c.toDataURL("image/jpeg",0.82));}
   catch(e){reject(e);}};
  img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("gambar tidak terbaca"));};
  img.src=url;});}
window.hapusFoto=id=>{const f=S.foto.find(x=>x.id===id);if(!f)return;
  if(!confirm(`Hapus foto "${f.nama||f.jenis}"?`))return;
  S.foto=S.foto.filter(x=>x.id!==id);simpan();toast("Foto dihapus");render();};
function vGaleriFoto(){const daftar=S.foto.filter(f=>f.proyekId===proyekAktif&&f.jenis!=="progress");
  return `<div class="kartu"><h2>Galeri foto proyek (kamera)</h2>
  <label>Jenis foto</label><select id="ftJenis">
   <option value="progres">Progres lapangan</option><option value="denah">Denah</option>
   <option value="nota">Nota material / bukti transfer</option></select>
  <div id="ftInput">${inputFoto("progres")}</div>
  <p class="redup">Ganti jenis di atas sebelum ambil foto; foto denah juga tampil
  di modul Denah Ruangan (tab Hitung) buat acuan ukur.</p>
  ${daftar.length?`<div class="galeri">${daftar.slice().reverse().map(f=>`<figure>
    <img src="${f.dataUrl}" alt="Foto ${esc(f.jenis)} ${esc(f.nama)}" loading="lazy">
    <figcaption><strong>${esc(f.jenis)}</strong> · ${esc(f.nama)}<br>${f.tanggal}
    <button class="kecil sekunder" onclick="hapusFoto('${f.id}')">Hapus</button></figcaption>
    </figure>`).join("")}</div>`:'<p class="redup">Belum ada foto proyek ini.</p>'}
  </div>`;}


/* ---------- UI denah bantu ukur (tap titik di foto) ---------- */
function vBantuUkurDenah(fotoDenah){
  if(!internal())return "";
  if(!fotoDenah.length)return `<div class="kartu"><h2>📐 Bantu ukur dari foto denah</h2>
   <p class="besar">Upload foto denah dulu di sebelah, lalu di sini kamu bisa
   tap 2 titik yang jarak aslinya kamu tahu (mis. lebar pintu 0,9 m) buat
   kalibrasi skala, terus tap 4 sudut ruangan — panjang/lebarnya dihitung
   dari skala itu. Ini <strong>bantu ukur</strong>, bukan baca gambar
   otomatis: hasil wajib dicek meteran dan dikonfirmasi sebelum masuk
   hitungan.</p></div>`;
  const foto=fotoDenah.find(f=>f.id===window._fotoUkurId)||fotoDenah[0];
  const titik=window._titikUkur||[];
  const mode=window._ukurMode||"kalibrasi";
  const kal=(S.kalibrasiDenah||{})[foto.id];
  const hasil=window._hasilUkur;
  return `<div class="kartu"><h2>📐 Bantu ukur dari foto denah</h2>
  <p class="besar">Ini <strong>bantu ukur</strong>, bukan baca gambar otomatis.
  Langkahnya: <strong>1)</strong> kalibrasi — tap 2 titik di gambar yang jarak
  aslinya kamu tahu, isi jarak aslinya. <strong>2)</strong> tap 4 sudut ruangan
  berurutan keliling. <strong>3)</strong> cek hasilnya pakai meteran, baru
  konfirmasi dan masukkan jadi ruangan.</p>
  <label>Pilih foto denah</label><select id="ukFoto" onchange="pilihFotoUkur(this.value)">
   ${fotoDenah.map(f=>`<option value="${f.id}" ${f.id===foto.id?"selected":""}>${esc(f.nama)} · ${f.tanggal}</option>`).join("")}
  </select>
  <div class="baris-tombol">
   <button class="${mode==="kalibrasi"?"":"sekunder"}" onclick="aturModeUkur('kalibrasi')">1️⃣ Kalibrasi skala (tap 2 titik)</button>
   <button class="${mode==="ruangan"?"":"sekunder"}" onclick="aturModeUkur('ruangan')">2️⃣ Ukur ruangan (tap 4 sudut)</button>
  </div>
  <p class="besar">${mode==="kalibrasi"
    ?`Tap titik kalibrasi di gambar: sudah ${titik.length} dari 2 titik.`
    :`Tap sudut ruangan berurutan keliling: sudah ${titik.length} dari 4 sudut.`}
   ${kal?`<br>Skala tersimpan: ${kal.jarakAsliMeter} m asli = jarak 2 titik itu.`:""}</p>
  <div style="position:relative">
   <img src="${foto.dataUrl}" alt="Foto denah buat bantu ukur"
    style="width:100%;display:block;border-radius:12px;touch-action:manipulation"
    onclick="tapGambarDenah(event,'${foto.id}')">
   ${titik.map((t,i)=>`<span style="position:absolute;left:${(t.x*100).toFixed(2)}%;top:${(t.y*100).toFixed(2)}%;
     transform:translate(-50%,-50%);background:#d32f2f;color:#fff;border-radius:50%;
     width:34px;height:34px;line-height:34px;text-align:center;font-weight:700;
     font-size:18px;pointer-events:none">${i+1}</span>`).join("")}
  </div>
  <div class="baris-tombol">
   <button class="sekunder" onclick="hapusTitikUkur()">↩️ Hapus titik terakhir</button>
   <button class="sekunder" onclick="ulangTitikUkur()">Ulang dari awal</button>
  </div>
  ${mode==="kalibrasi"&&titik.length===2?`<label>Jarak asli 2 titik itu berapa meter? (mis. lebar pintu 0,9)</label>
   <input id="ukJarakAsli" type="number" step="any" min="0" placeholder="mis. 0,9">
   <button class="tombol-besar" onclick="simpanKalibrasiUI('${foto.id}')">💾 Simpan skala ini</button>`:""}
  ${mode==="ruangan"&&!kal?`<p class="peringatan">⚠ Foto ini belum dikalibrasi skalanya.
   Kerjakan langkah 1 dulu, kalau tidak hasilnya ngawur.</p>`:""}
  ${hasil?`<h3>Hasil bantu ukur (belum masuk hitungan)</h3>
   <p class="besar">Panjang <strong>${String(hasil.panjang).replace(".",",")} m</strong> ·
   lebar <strong>${String(hasil.lebar).replace(".",",")} m</strong> ·
   luas ${String(hasil.luas).replace(".",",")} m²<br>
   ⚠ ${esc(hasil.peringatan)}</p>
   <label>Nama ruangan</label><input id="ukNama" placeholder="mis. Kamar dari foto denah">
   <label>Tinggi dinding (m)</label><input id="ukTinggi" type="number" step="any" value="3">
   <label><input id="ukKonfirmasi" type="checkbox">
   ✅ Sudah saya cek pakai meteran, ukuran ini benar (wajib dicentang
   supaya masuk hitungan)</label>
   <button class="tombol-besar" onclick="masukkanRuanganUkur()">➕ Masukkan jadi ruangan</button>`:""}
  </div>`;}
window.pilihFotoUkur=id=>{window._fotoUkurId=id;window._titikUkur=[];
  window._hasilUkur=null;render();};
window.aturModeUkur=mode=>{window._ukurMode=mode;window._titikUkur=[];
  window._hasilUkur=null;render();};
window.tapGambarDenah=(ev,fotoId)=>{
  const img=ev.currentTarget,rect=img.getBoundingClientRect();
  const x=(ev.clientX-rect.left)/rect.width;
  const y=(ev.clientY-rect.top)/rect.height;
  if(!(x>=0&&x<=1&&y>=0&&y<=1))return;
  const mode=window._ukurMode||"kalibrasi";
  const maks=mode==="kalibrasi"?2:4;
  window._titikUkur=window._titikUkur||[];
  if(window._titikUkur.length>=maks)
    return toast(mode==="kalibrasi"
      ?"Sudah 2 titik — isi jarak aslinya di bawah, atau ulang dari awal"
      :"Sudah 4 sudut — lihat hasil di bawah, atau ulang dari awal");
  window._titikUkur.push({x:+x.toFixed(4),y:+y.toFixed(4)});
  if(mode==="ruangan"&&window._titikUkur.length===4){
    const kal=(S.kalibrasiDenah||{})[fotoId];
    window._hasilUkur=ukurRuanganDariGambar(kal,window._titikUkur);
    if(!window._hasilUkur)
      toast("Belum bisa dihitung: kalibrasi skala dulu (langkah 1)");}
  render();};
window.hapusTitikUkur=()=>{(window._titikUkur||[]).pop();
  window._hasilUkur=null;render();};
window.ulangTitikUkur=()=>{window._titikUkur=[];window._hasilUkur=null;render();};
window.simpanKalibrasiUI=fotoId=>{
  const jarak=parseFloat(String($("#ukJarakAsli").value).replace(",","."));
  const titik=window._titikUkur||[];
  const kal=kalibrasiSkalaDenah(titik[0],titik[1],jarak);
  if(!kal)return toast("Isi jarak asli 2 titik itu (meter, lebih dari 0)");
  simpanKalibrasiDenah(fotoId,kal);
  window._ukurMode="ruangan";window._titikUkur=[];window._hasilUkur=null;
  toast("Skala tersimpan. Sekarang tap 4 sudut ruangan.");render();};
window.masukkanRuanganUkur=()=>{
  const hasil=window._hasilUkur;if(!hasil)return;
  const konfirmasi=$("#ukKonfirmasi").checked;
  const ruangan=ruanganDariUkurGambar(hasil,{
    nama:$("#ukNama").value,tinggi:+$("#ukTinggi").value||3,
    terkonfirmasi:konfirmasi});
  if(!ruangan)return toast("Ukuran ruangan tidak masuk akal");
  window._titikUkur=[];window._hasilUkur=null;
  toast(konfirmasi
    ?"Ruangan masuk hitungan denah"
    :"Ruangan tersimpan tapi DITAHAN dari hitungan sampai dikonfirmasi meteran");
  render();};

/* ---------- UI nota foto jadi catatan ---------- */
function vNota(){
  if(!internal())return "";
  const daftar=(S.nota||[]).filter(n=>n.proyekId===proyekAktif)
    .slice().reverse();
  const saran=window._saranNota;
  return `<div class="kartu"><h2>🧾 Nota foto jadi catatan</h2>
  <p class="besar">Foto nota toko, isi form cepatnya, simpan — langsung jadi
  kas keluar${""} dan stok masuk bila bahannya diisi. Foto notanya terlampir
  di catatan. Bila HP ini punya pembaca teks foto (OCR), angka totalnya
  disarankan otomatis, tapi <strong>wajib kamu cek dan betulkan</strong>
  sebelum simpan. Bila tidak punya, form diisi manual — aplikasi tidak
  pura-pura bisa baca.</p>
  <label>📷 Foto nota pakai kamera</label>
  <input type="file" accept="image/*" capture="environment" onchange="pilihFotoNota(this)">
  <label>🖼️ Atau pilih foto nota dari galeri</label>
  <input type="file" accept="image/*" onchange="pilihFotoNota(this)">
  ${window._notaFoto?`<p class="besar">Foto nota siap: ${esc(window._notaFotoNama||"nota")}
   <br><img src="${window._notaFoto}" alt="Foto nota" style="max-width:100%;border-radius:12px"></p>`:""}
  ${saran?`<p class="${saran.tersedia?"besar":"peringatan"}">${saran.tersedia
    ?`Saran bacaan foto: total ${saran.totalSaran?rp(saran.totalSaran):"tidak terbaca"}`
      +(saran.tanggalSaran?`, tanggal ${fmtTanggalID(saran.tanggalSaran)}`:"")
      +". Cek lagi angkanya di foto sebelum simpan."
    :"⚠ "+esc(saran.catatan)}</p>`:""}
  <label>Nama toko</label><input id="ntToko" placeholder="mis. Toko Berkah">
  <label>Tanggal nota</label><input id="ntTanggal" type="date" value="${hariIni()}">
  <label>Total nota (Rp)</label><input id="ntTotal" type="number" min="0"
   value="${saran?.totalSaran||""}">
  <label>Isi nota / item</label><input id="ntItem" placeholder="mis. semen 10 sak, pasir 1 truk">
  <label>Nama bahan buat masuk stok (boleh kosong)</label>
  <input id="ntBahan" placeholder="mis. Semen 50 kg">
  <label>Jumlah bahan masuk stok</label><input id="ntJumlahBahan" type="number" step="any" min="0">
  <label>Satuan bahan</label><input id="ntSatuanBahan" value="sak">
  <label><input id="ntKonfirmasi" type="checkbox">
  ✅ Angka nota sudah saya cek dari fotonya (wajib dicentang supaya masuk
  kas/stok)</label>
  <button class="tombol-besar" onclick="simpanNotaUI()">💾 Simpan nota jadi catatan</button>
  ${daftar.length?`<h3>Nota tersimpan proyek ini</h3>`+daftar.map(n=>`
   <div class="kartu-orang">
    <div class="nama-orang">${esc(n.toko||"Nota tanpa nama toko")} — ${rp(n.total)}</div>
    <div class="besar">${fmtTanggalID(n.tanggal)}${n.item?` · ${esc(n.item)}`:""}
     ${n.terkonfirmasi?" · ✅ masuk kas"+(n.stokId?" + stok":"")
       :" · ⛔ belum dikonfirmasi, belum masuk kas/stok"}</div>
    ${n.fotoDataUrl?`<img src="${n.fotoDataUrl}" alt="Foto nota ${esc(n.toko)}"
      loading="lazy" style="max-width:100%;border-radius:12px">`:""}
    <div class="baris-tombol">
     <button class="sekunder" onclick="editNotaUI('${n.id}')">✏️ Ubah nota</button>
     <button class="bahaya" onclick="hapusNotaUI('${n.id}')">🗑 Hapus nota</button>
    </div></div>`).join(""):'<p class="besar">Belum ada nota tersimpan.</p>'}
  </div>`;}
window.pilihFotoNota=async input=>{
  const f=input.files[0];if(!f)return;
  try{
    window._notaFoto=await kompresFoto(f);
    window._notaFotoNama=f.name||"foto nota";
    window._saranNota=await ocrNotaSaran(f);
    toast(window._saranNota.tersedia
      ?"Foto nota siap, angka saran wajib dicek"
      :"Foto nota siap, isi form manual");
    render();
    if(window._saranNota.tanggalSaran&&$("#ntTanggal"))
      $("#ntTanggal").value=window._saranNota.tanggalSaran;
  }catch(e){toast("Foto nota gagal diproses: "+e.message);}};
window.simpanNotaUI=()=>{
  const nota=tambahNota({toko:$("#ntToko").value,
    tanggal:$("#ntTanggal").value||hariIni(),
    total:+$("#ntTotal").value||0,item:$("#ntItem").value,
    fotoDataUrl:window._notaFoto||"",fotoNama:window._notaFotoNama||"",
    dariOCR:!!window._saranNota?.tersedia,
    terkonfirmasi:$("#ntKonfirmasi").checked,
    namaMaterial:$("#ntBahan").value,
    jumlahMaterial:+$("#ntJumlahBahan").value||0,
    satuanMaterial:$("#ntSatuanBahan").value});
  if(!nota)return toast("Total nota diisi dulu (lebih dari 0)");
  window._notaFoto=null;window._notaFotoNama="";window._saranNota=null;
  toast(nota.terkonfirmasi
    ?"Nota tersimpan, masuk kas"+(nota.stokId?" dan stok":"")
    :"Nota tersimpan, belum masuk kas/stok sampai dikonfirmasi");
  render();};
window.editNotaUI=id=>{
  const n=(S.nota||[]).find(x=>x.id===id);if(!n)return;
  const toko=prompt("Nama toko:",n.toko||"");if(toko==null)return;
  const total=prompt("Total nota (Rp):",n.total);if(total==null)return;
  const item=prompt("Isi nota / item:",n.item||"");if(item==null)return;
  editNota(id,{toko,total:+String(total).replace(/[^\d]/g,"")||n.total,item});
  toast("Nota diubah");render();};
window.hapusNotaUI=id=>{
  const n=(S.nota||[]).find(x=>x.id===id);if(!n)return;
  if(!confirm(`Hapus nota ${n.toko||""} ${rp(n.total)}? Kas/stok hasil nota ini ikut dibersihkan.`))return;
  hapusNota(id);toast("Nota dihapus");render();};

/* ---------- UI sinkron antar HP (berkas + teks tempel) ---------- */
function vSinkron(){
  const ukuran=ukuranTeksSinkron();
  const pra=window._pratinjauSinkron;
  return `<h3>🔄 Sinkron ke HP lain (gratis, tanpa server)</h3>
  <p class="besar">Kirim data ke HP lain pakai berkas atau teks tempel
  (WA/catatan). Di HP tujuan: tempel/pilih berkasnya, lihat pratinjau,
  baru gabung. Data yang id-nya sudah ada <strong>dilewati</strong>, jadi
  gabung berkali-kali tidak dobel. ${esc(ukuran.saran)}</p>
  <div class="baris-tombol">
   <button onclick="unduhPaketSinkron()">⬇️ Unduh berkas sinkron</button>
   <button class="sekunder" onclick="salinTeksSinkron()">📋 Salin teks sinkron</button>
  </div>
  <label>Tempel teks sinkron dari HP lain di sini</label>
  <textarea id="skTeks" rows="4" placeholder="BANGUNKU-SINKRON-1:..."></textarea>
  <label>Atau pilih berkas sinkron / backup JSON</label>
  <input id="skFile" type="file" accept="application/json,.json,.txt">
  <button class="tombol-besar" onclick="pratinjauSinkronUI()">👀 Lihat pratinjau dulu</button>
  ${pra?`<p class="besar">Pratinjau gabung: <strong>${pra.totalBaru} data baru</strong>
   akan masuk, ${pra.totalLewat} data sudah ada (dilewati, anti dobel).
   ${Object.entries(pra.rincian).filter(([,r])=>r.baru>0)
     .map(([k,r])=>`<br>• ${esc(k)}: +${r.baru} baru`).join("")}</p>
   <button class="tombol-besar" onclick="gabungSinkronUI()">✅ Gabung sekarang</button>
   <button class="sekunder" onclick="window._pratinjauSinkron=null;window._paketSinkronMasuk=null;render()">Batal</button>`:""}`;}
window.unduhPaketSinkron=()=>{
  const blob=new Blob([JSON.stringify(paketSinkron(),null,2)],
    {type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="bangunku-sinkron-"+hariIni()+".json";a.click();
  URL.revokeObjectURL(a.href);toast("Berkas sinkron diunduh");};
window.salinTeksSinkron=async()=>{
  const teks=teksPaketSinkron();
  try{await navigator.clipboard.writeText(teks);
    toast("Teks sinkron tersalin, tempel di HP lain");}
  catch(e){const el=$("#skTeks");if(el){el.value=teks;el.select();}
    toast("Salin manual teks di kotak bawah ini");}};
window.pratinjauSinkronUI=async()=>{
  let isi=$("#skTeks").value.trim();
  const f=$("#skFile").files[0];
  if(f)isi=await f.text();
  if(!isi)return toast("Tempel teks sinkron atau pilih berkasnya dulu");
  const paket=bacaPaketSinkron(isi);
  if(!paket)return toast("Itu bukan paket sinkron / backup BangunKu");
  window._paketSinkronMasuk=paket;
  window._pratinjauSinkron=pratinjauGabungSinkron(paket);
  toast("Pratinjau siap, cek dulu sebelum gabung");render();};
window.gabungSinkronUI=()=>{
  if(!window._paketSinkronMasuk)return toast("Lihat pratinjau dulu");
  const hasil=gabungSinkron(window._paketSinkronMasuk);
  window._paketSinkronMasuk=null;window._pratinjauSinkron=null;
  if(!proyekAktif||!S.proyek.some(p=>p.id===proyekAktif))
    proyekAktif=S.proyek[0]?.id||null;
  toast(hasil?`Gabung selesai: ${hasil.totalBaru} data baru masuk, `
    +`${hasil.totalLewat} dilewati (sudah ada)`:"Gabung gagal");
  render();};

function vRabRap(){const p=proyek();
  if(!p)return `<h1>RAB / RAP</h1><div class="kartu">
   <p class="besar">Belum ada proyek. Buat proyek dulu di Beranda,
   baru RAB/RAP bisa diisi.</p>
   <button class="tombol-besar" onclick="keView('dashboard')">🏠 Ke Beranda, buat proyek</button></div>`;
  const items=S.rab.filter(r=>r.proyekId===p.id);
  const rab=bangunRAB(items,p.overheadPct,p.profitPct,p.ppnPct);
  const banding=bandingRABRAP(items,S.rap.filter(r=>r.proyekId===p.id));
  const editRab=items.find(i=>i.id===window._editRab);
  const daftarRap=S.rap.filter(r=>r.proyekId===p.id);
  const editRap=daftarRap.find(r=>r.id===window._editRap);
  return `<h1>RAB ${internal()?"& RAP":"(estimasi)"}</h1>${pilihanProyek()}
  <div class="kartu"><h2>RAB ke klien</h2>
  ${items.length?items.map(i=>`<div class="kartu-orang">
   <div class="nama-orang">${esc(i.pekerjaan)}</div>
   <div class="besar">${i.volume} ${esc(i.satuan)} · ${esc(i.kategori||"lainnya")} ·
    <strong>${rp(i.total)}</strong></div>
   ${internal()?`<div class="baris-tombol">
    <button class="sekunder" onclick="window._editRab='${i.id}';render();gulirKe('formRab')">✏️ Ubah item</button>
    <button class="bahaya" onclick="hapusRabUI('${i.id}')">🗑 Hapus item</button></div>`:""}
  </div>`).join(""):'<p class="besar">Belum ada item RAB. Tambah manual di bawah atau dari kalkulator/denah.</p>'}
  <p>Subtotal ${rp(rab.subtotal)} · Overhead ${rp(rab.overhead)} · Profit ${rp(rab.profit)} · PPN ${rp(rab.ppn)}<br>
  <strong>Total RAB: ${rp(rab.total)}</strong></p>
  <div class="baris-tombol">
   <button class="sekunder" onclick="cetakLaporan('rab')">🖨️ Cetak / PDF RAB</button>
   <button class="sekunder" onclick="unduhCSVRAB()">⬇️ CSV RAB (Excel)</button>
  </div>
  ${internal()?`<details class="lipat" id="formRab" ${editRab?"open":""}>
   <summary>${editRab?"✏️ Ubah item RAB":"➕ Tambah item RAB manual"}</summary>
   <label>Nama pekerjaan</label><input id="rabNama" value="${esc(editRab?.pekerjaan||"")}" placeholder="mis. Cor dak lantai 2">
   <label>Kategori</label><input id="rabKategori" value="${esc(editRab?.kategori||"lainnya")}">
   <label>Volume</label><input id="rabVolume" type="number" step="any" value="${editRab?.volume??1}">
   <label>Satuan</label><input id="rabSatuan" value="${esc(editRab?.satuan||"ls")}">
   <label>Total harga item (Rp)</label><input id="rabTotal" type="number" value="${editRab?.total??""}">
   <label>Dari total itu, material (Rp, boleh kosong)</label><input id="rabMaterial" type="number" value="${editRab?.material??""}">
   <label>Upah (Rp, boleh kosong)</label><input id="rabUpah" type="number" value="${editRab?.upah??""}">
   <div class="baris-tombol"><button onclick="simpanRabUI()">${editRab?"Simpan perubahan RAB":"➕ Tambah ke RAB"}</button>
   ${editRab?'<button class="sekunder" onclick="window._editRab=null;render()">Batal ubah</button>':""}</div>
  </details>
  <h2>RAP — biaya riil (internal)</h2>
  ${tabel(["Pekerjaan","RAB item","RAP riil","Selisih"],banding.perItem.map(i=>
   `<tr><td>${esc(i.pekerjaan)}</td><td class="kanan">${rp(i.rab)}</td><td class="kanan">${rp(i.rap)}</td>
    <td class="kanan ${i.selisih>=0?"hijau":"merah"}">${rp(i.selisih)} ${i.selisih<0?"⚠️ OVERBUDGET":""}</td></tr>`).join(""))}
  <p><strong>Laba/rugi item: <span class="${banding.labaRugi>=0?"hijau":"merah"}">${rp(banding.labaRugi)}</span></strong></p>
  ${vDaftarBelanja()}
  <h3>Catatan biaya riil (RAP)</h3>
  ${daftarRap.length?daftarRap.map(r=>`<div class="kartu-orang">
   <div class="nama-orang">${esc(r.pekerjaan||"Biaya riil")}</div>
   <div class="besar">Material ${rp(r.material||0)} · upah ${rp(r.upah||0)} ·
    alat/transport/operasional ${rp((r.alat||0)+(r.transport||0)+(r.operasional||0))} ·
    total <strong>${rp((r.material||0)+(r.upah||0)+(r.alat||0)+(r.transport||0)+(r.operasional||0))}</strong></div>
   <div class="baris-tombol">
    <button class="sekunder" onclick="window._editRap='${r.id}';render();gulirKe('formRap')">✏️ Ubah RAP</button>
    <button class="bahaya" onclick="hapusRapUI('${r.id}')">🗑 Hapus RAP</button>
   </div></div>`).join(""):'<p class="besar">Belum ada catatan RAP.</p>'}
  <details class="lipat" id="formRap" ${editRap?"open":""}>
   <summary>${editRap?"✏️ Ubah biaya riil (RAP)":"➕ Catat biaya riil (RAP)"}</summary>
   <label>Item RAB</label><select id="rapItem">
    <option value="">Tanpa item RAB</option>
    ${items.map(i=>`<option value="${i.id}" ${editRap?.rabId===i.id?"selected":""}>${esc(i.pekerjaan)}</option>`).join("")}</select>
   <label>Material (Rp)</label><input id="rapMaterial" type="number" value="${editRap?.material??0}">
   <label>Upah (Rp)</label><input id="rapUpah" type="number" value="${editRap?.upah??0}">
   <label>Alat (Rp)</label><input id="rapAlat" type="number" value="${editRap?.alat??0}">
   <label>Transport (Rp)</label><input id="rapTransport" type="number" value="${editRap?.transport??0}">
   <label>Operasional (Rp)</label><input id="rapOperasional" type="number" value="${editRap?.operasional??0}">
   <div class="baris-tombol"><button onclick="simpanRapUI()">${editRap?"Simpan perubahan RAP":"➕ Simpan RAP"}</button>
   ${editRap?'<button class="sekunder" onclick="window._editRap=null;render()">Batal ubah</button>':""}</div>
  </details>`:'<p class="redup">RAP & margin internal tidak ditampilkan ke owner/tukang.</p>'}
  </div>${vKurvaS()}`;}
window.simpanRabUI=()=>{const data={pekerjaan:$("#rabNama").value,
   kategori:$("#rabKategori").value,satuan:$("#rabSatuan").value,
   volume:+$("#rabVolume").value||0,total:+$("#rabTotal").value||0,
   material:+$("#rabMaterial").value||0,upah:+$("#rabUpah").value||0};
  const hasil=window._editRab?editItemRAB(window._editRab,data):tambahItemRAB(data);
  if(!hasil)return toast("Nama pekerjaan RAB diisi dulu");
  window._editRab=null;toast("Item RAB tersimpan");render();};
window.hapusRabUI=id=>{const i=S.rab.find(x=>x.id===id);if(!i)return;
  if(!confirm(`Hapus item RAB "${i.pekerjaan}" (${rp(i.total)})? Catatan RAP terkait tetap tersimpan.`))return;
  hapusItemRAB(id);if(window._editRab===id)window._editRab=null;
  toast("Item RAB dihapus");render();};
window.simpanRapUI=()=>{const data={rabId:$("#rapItem").value||null,
   material:+$("#rapMaterial").value||0,upah:+$("#rapUpah").value||0,
   alat:+$("#rapAlat").value||0,transport:+$("#rapTransport").value||0,
   operasional:+$("#rapOperasional").value||0};
  const hasil=window._editRap?editItemRAP(window._editRap,data):tambahItemRAP(data);
  if(!hasil)return toast("RAP tidak ditemukan");
  window._editRap=null;toast("RAP tersimpan");render();};
window.hapusRapUI=id=>{const r=S.rap.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Hapus catatan RAP "${r.pekerjaan||"Biaya riil"}"?`))return;
  hapusItemRAP(id);if(window._editRap===id)window._editRap=null;
  toast("RAP dihapus");render();};
window.tambahRAP=()=>{const item=S.rab.find(r=>r.id===$("#rapItem").value);if(!item)return;
  tambahItemRAP({rabId:item.id,material:+$("#rapMaterial").value||0,
   upah:+$("#rapUpah").value||0,transport:+$("#rapLain")?.value||0});
  toast("RAP tersimpan");render();};

function vLainnya(){const p=proyek();
  if(!p)return `<h1>Lainnya</h1><div class="kartu">
   <p class="besar">Belum ada proyek. Buat proyek dulu di Beranda,
   baru stok, invoice, dan catatan lain bisa diisi.</p>
   <button class="tombol-besar" onclick="keView('dashboard')">🏠 Ke Beranda, buat proyek</button></div>
   ${vTampilanPanduan()}
   <div class="kartu"><h2>Data: ekspor / impor / demo</h2>
   <button class="kecil" onclick="eksporJSON()">⬇️ Ekspor JSON</button>
   <label>Impor JSON</label><input id="imporFile" type="file" accept="application/json">
   <button class="kecil sekunder" onclick="imporJSON()">⬆️ Impor</button>
   <button class="tombol-besar bahaya" onclick="hapusDemo()">🗑 Hapus data demo saja (data buatanmu tetap aman)</button>
   ${vSinkron()}</div>`;
  const bahanTerdaftar=S.material.filter(m=>!m.terhapus);
  const stokPer=bahanTerdaftar.map(m=>({m,stok:stokSekarang(p.id,m.id)}));
  const editMaterialUI=bahanTerdaftar.find(m=>m.id===window._editMaterial);
  const daftarTermin=S.termin.filter(t=>t.proyekId===p.id);
  const editTerminUI=daftarTermin.find(t=>t.id===window._editTermin);
  const daftarKas=S.kas.filter(k=>k.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal||"").localeCompare(String(a.tanggal||"")));
  const editKasUI=daftarKas.find(k=>k.id===window._editKas);
  return `<h1>Lainnya</h1>${pilihanProyek()}
  ${vRequestMaterial()}${vKontrak()}${vInvoiceTermin()}${vGantunganUpah()}
  ${vCeklistSerahTerima()}${vCatatanK3()}${vHargaToko()}${vJadwalKerja()}
  ${vCatatanHarian()}${vAlat()}
  <div class="kartu"><h2>Material & stok proyek</h2>
  ${stokPer.length?stokPer.map(({m,stok})=>{const riwayatHarga=riwayatHargaMaterial(m.id,p.id);
   const hargaTerakhir=riwayatHarga[riwayatHarga.length-1];return `<div class="kartu-orang">
   <div class="nama-orang">${esc(m.nama)}</div>
   <div class="besar">Stok <strong>${stok} ${esc(m.satuan)}</strong> · minimum ${m.stokMinimum} ${stok<m.stokMinimum?"⚠️ hampir habis":""} · harga ${rp(m.harga||0)}</div>
   ${hargaTerakhir?`<div class="besar">Harga beli terakhir: <strong>${rp(hargaTerakhir.hargaSatuan)}/${esc(m.satuan)}</strong>
     ${hargaTerakhir.pemasok?`dari ${esc(hargaTerakhir.pemasok)}`:""}
     ${hargaTerakhir.suratJalan?`(surat jalan ${esc(hargaTerakhir.suratJalan)})`:""}
     · ${fmtTanggalID(hargaTerakhir.tanggal)}</div>
    <details class="lipat"><summary>Riwayat harga beli (${riwayatHarga.length}× masuk)</summary>
    ${riwayatHarga.slice().reverse().map(r=>`<div class="besar">${fmtTanggalID(r.tanggal)} ·
      ${rp(r.hargaSatuan)}/${esc(m.satuan)} · ${r.jumlah} ${esc(m.satuan)}
      ${r.pemasok?`· ${esc(r.pemasok)}`:""}${r.suratJalan?`· surat jalan ${esc(r.suratJalan)}`:""}</div>`).join("")}
    </details>`:'<div class="besar">Belum ada riwayat harga beli (isi harga satuan saat stok masuk).</div>'}
   ${internal()?`<div class="baris-tombol">
    <button class="sekunder" onclick="window._editMaterial='${m.id}';render();gulirKe('formMaterial')">✏️ Ubah material</button>
    <button class="bahaya" onclick="hapusMaterialUI('${m.id}')">🗑 Hapus material</button></div>`:""}
  </div>`;}).join(""):'<p class="besar">Belum ada material.</p>'}
  ${internal()?`<details class="lipat" id="formMaterial" ${editMaterialUI?"open":""}>
   <summary>${editMaterialUI?"✏️ Ubah material":"➕ Tambah material baru"}</summary>
   <label>Nama material</label><input id="mtNama" value="${esc(editMaterialUI?.nama||"")}" placeholder="mis. Semen 50 kg">
   <label>Satuan</label><input id="mtSatuan" value="${esc(editMaterialUI?.satuan||"pcs")}">
   <label>Harga satuan (Rp)</label><input id="mtHarga" type="number" value="${editMaterialUI?.harga??""}">
   <label>Stok minimum</label><input id="mtMinimum" type="number" step="any" value="${editMaterialUI?.stokMinimum??0}">
   <div class="baris-tombol"><button onclick="simpanMaterialUI()">${editMaterialUI?"Simpan perubahan material":"➕ Tambah material"}</button>
   ${editMaterialUI?'<button class="sekunder" onclick="window._editMaterial=null;render()">Batal ubah</button>':""}</div>
  </details>
  <h3>Catat stok masuk / keluar / hitung ulang (opname)</h3>
  <label>Material</label><select id="stMaterial">${bahanTerdaftar.map(m=>`<option value="${m.id}">${esc(m.nama)}</option>`).join("")}</select>
  <label>Jenis</label><select id="stJenis">
   <option value="masuk">Masuk (barang datang)</option>
   <option value="keluar">Keluar / dipakai</option>
   <option value="opname">Hitung ulang gudang (opname)</option></select>
  <label>Jumlah — khusus opname: isi stok fisik hasil hitung gudang</label>
  <input id="stJumlah" type="number" step="any" min="0">
  <label>Pemasok / toko (untuk barang masuk)</label>
  <input id="stPemasok" placeholder="mis. Toko Berkah">
  <label>Nomor surat jalan</label>
  <input id="stSuratJalan" placeholder="mis. SJ-2026-001">
  <label>Harga satuan beli (Rp, untuk riwayat harga)</label>
  <input id="stHargaSatuan" type="number" min="0">
  <button class="tombol-besar" onclick="tambahStok()">➕ Simpan gerakan stok</button>
  <p class="redup">Salah catat? Pakai tombol Batalkan transaksi di riwayat —
  stok kembali seperti sebelum, catatan tetap tampil berlabel batal.</p>
  <h3>Riwayat gerakan stok</h3>
  ${S.stok.filter(x=>x.proyekId===p.id).slice().sort((a,b)=>String(b.tanggal||"").localeCompare(String(a.tanggal||"")))
    .map(x=>{const m=S.material.find(v=>v.id===x.materialId);return `<div class="kartu-orang">
     <div class="besar">${fmtTanggalID(x.tanggal)} · ${esc(m?.nama||"Material")} ·
      ${x.jenis==="masuk"?"masuk":x.jenis==="opname"
        ?`opname: stok fisik ${x.stokFisik??x.jumlah} ${esc(m?.satuan||"")} (selisih ${x.selisih>0?"+":""}${x.selisih??0})`
        :"keluar"} ${x.jenis==="opname"?"":`<strong>${x.jumlah} ${esc(m?.satuan||"")}</strong>`}
      ${x.batal?'<span class="badge">BATAL</span>':""}</div>
     ${x.pemasok||x.suratJalan||x.hargaSatuan?`<div class="besar">
      ${x.pemasok?`Pemasok: ${esc(x.pemasok)}`:""}
      ${x.suratJalan?`· Surat jalan: ${esc(x.suratJalan)}`:""}
      ${x.hargaSatuan?`· Harga: ${rp(x.hargaSatuan)}/${esc(m?.satuan||"")}`:""}</div>`:""}
     ${x.batal?`<div class="besar">Transaksi dibatalkan${x.batalTanggal?` ${fmtTanggalID(x.batalTanggal)}`:""} — tidak dihitung ke stok.</div>`
      :`<div class="baris-tombol">
      <button class="sekunder" onclick="editGerakanStokUI('${x.id}')">✏️ Ubah gerakan</button>
      <button class="sekunder" onclick="batalkanGerakanStokUI('${x.id}')">↩️ Batalkan transaksi</button>
      <button class="bahaya" onclick="hapusGerakanStokUI('${x.id}')">🗑 Hapus gerakan</button>
     </div>`}</div>`;}).join("")||'<p class="besar">Belum ada gerakan stok.</p>'}`:""}</div>
  <div class="kartu"><h2>Progres, kas & termin</h2>
  <h3>Termin pembayaran</h3>
  ${daftarTermin.length?daftarTermin.map(t=>`<div class="kartu-orang">
   <div class="nama-orang">${esc(t.nama)}</div>
   <div class="besar">${t.persen||0}% · <strong>${rp(t.jumlah)}</strong> · ${t.status==="lunas"?"✅ lunas":"belum dibayar"}${t.tanggalJatuhTempo?` · jatuh tempo ${fmtTanggalID(t.tanggalJatuhTempo)}`:""}</div>
   ${internal()?`<div class="baris-tombol">
    <button class="sekunder" onclick="window._editTermin='${t.id}';render();gulirKe('formTermin')">✏️ Ubah termin</button>
    <button class="sekunder" onclick="editTermin('${t.id}',{status:'${t.status==="lunas"?"belum":"lunas"}'});render()">${t.status==="lunas"?"Tandai belum":"Tandai lunas"}</button>
    <button class="bahaya" onclick="hapusTerminUI('${t.id}')">🗑 Hapus termin</button></div>`:""}
  </div>`).join(""):'<p class="besar">Belum ada termin.</p>'}
  ${internal()?`<details class="lipat" id="formTermin" ${editTerminUI?"open":""}>
   <summary>${editTerminUI?"✏️ Ubah termin":"➕ Tambah termin"}</summary>
   <label>Nama termin</label><input id="tmNama" value="${esc(editTerminUI?.nama||"")}" placeholder="mis. DP / Termin 1">
   <label>Persen (%)</label><input id="tmPersen" type="number" step="any" value="${editTerminUI?.persen??""}">
   <label>Jumlah (Rp)</label><input id="tmJumlah" type="number" value="${editTerminUI?.jumlah??""}">
   <label>Tanggal jatuh tempo (buat pengingat)</label><input id="tmJatuhTempo" type="date" value="${editTerminUI?.tanggalJatuhTempo||""}">
   <label>Status</label><select id="tmStatus">
    <option value="belum" ${editTerminUI?.status!=="lunas"?"selected":""}>Belum dibayar</option>
    <option value="lunas" ${editTerminUI?.status==="lunas"?"selected":""}>Lunas</option></select>
   <div class="baris-tombol"><button onclick="simpanTerminUI()">${editTerminUI?"Simpan perubahan termin":"➕ Tambah termin"}</button>
   ${editTerminUI?'<button class="sekunder" onclick="window._editTermin=null;render()">Batal ubah</button>':""}</div>
  </details>`:""}
  ${internal()?`<label>Item progres</label><input id="pgItem"><label>Persen selesai</label><input id="pgPersen" type="number">
  <label>Cuaca/kendala</label><input id="pgCatatan"><button class="kecil" onclick="tambahProgres()">Simpan progres</button>
  <div id="formKas"><label>Kas: jenis</label><select id="ksJenis">
   <option value="masuk" ${editKasUI?.jenis!=="keluar"?"selected":""}>Masuk</option>
   <option value="keluar" ${editKasUI?.jenis==="keluar"?"selected":""}>Keluar</option></select>
  <label>Jumlah kas (Rp)</label><input id="ksJumlah" type="number" value="${editKasUI?.jumlah??""}">
  <label>Keterangan</label><input id="ksKet" value="${esc(editKasUI?.keterangan||"")}">
  <label>Kas keluar ini untuk apa?</label><select id="ksKategori">
   <option value="umum" ${editKasUI?.kategori==="umum"?"selected":""}>Umum (tidak masuk hitung laba)</option>
   <option value="lain" ${editKasUI?.kategori==="lain"?"selected":""}>Pengeluaran lain proyek (masuk hitung laba)</option>
   <option value="material" ${editKasUI?.kategori==="material"?"selected":""}>Material (sudah di RAP, tidak dihitung dobel)</option>
   <option value="upah" ${editKasUI?.kategori==="upah"?"selected":""}>Upah (sudah di gajian, tidak dihitung dobel)</option></select>
  <button onclick="simpanKasUI()">${editKasUI?"Simpan perubahan kas":"➕ Tambah kas"}</button>
  ${editKasUI?'<button class="sekunder" onclick="window._editKas=null;render()">Batal ubah kas</button>':""}
  <h3>Riwayat kas proyek ini</h3>
  </div>
  ${daftarKas.length?daftarKas.map(k=>`<div class="kartu-orang">
   <div class="besar">${fmtTanggalID(k.tanggal)} · ${k.jenis==="masuk"?"masuk":"keluar"} ·
    <strong>${rp(k.jumlah)}</strong>${k.keterangan?` · ${esc(k.keterangan)}`:""} · ${esc(k.kategori||"umum")}</div>
   <div class="baris-tombol">
    <button class="sekunder" onclick="window._editKas='${k.id}';render();gulirKe('formKas')">✏️ Ubah kas</button>
    <button class="bahaya" onclick="hapusKasUI('${k.id}')">🗑 Hapus kas</button>
   </div></div>`).join(""):'<p class="besar">Belum ada kas.</p>'}`:""}</div>
  ${internal()?kartuLabaProyek():""}${vPunchList()}
  <div class="kartu"><h2>Upah umum per bidang + tingkat (Rp/hari)</h2>
  <p class="redup">Ini upah bawaan saat tambah pekerja. Kenek listrik, kenek plafon,
  tukang listrik, dan kepala tukang bisa beda semua. Upah per orang tetap bisa
  diubah sendiri di kartu pekerjanya. Nilai awal patokan tengah upah Indonesia —
  Jabodetabek, riset 12 Des 2026; kenek bawaan lebih rendah dari tukang bidang sama.</p>
  ${daftarBidang().map(b=>`<h3>Bidang ${esc(labelBidang(b))}</h3>
   <div class="grid-tarif">${TINGKAT_LIST.map(t=>`<div>
    <label>${esc(labelBidangTingkat(b,t))}</label>
    <input data-tarif="${b}:${t}" type="number" inputmode="numeric"
     value="${tarifTemplateUntuk(b,t)}" ${internal()?"":"disabled"}></div>`).join("")}</div>`).join("")}
  ${internal()?`<div class="baris-tombol">
   <button onclick="simpanTarifTemplate()">💾 Simpan upah umum</button>
   <button class="sekunder" onclick="resetTarifTemplateUI()">↩️ Kembalikan bawaan</button>
  </div>`:""}</div>
  <div class="kartu"><h2>Katalog Harga Indonesia — Jabodetabek, Rupiah</h2>
  <p class="redup">Sekali ubah, semua kalkulator ikut. Nilai awal = patokan tengah
  riset pasar Indonesia 12 Des 2026 (Jabodetabek sebagai awal); rentang pasar + sumber + tanggal di bawah tiap harga. Bukan harga negara lain/USD. Harga toko
  daerahmu bisa beda jauh (eceran vs partai/DO) — sesuaikan.</p>
  ${Object.keys(HARGA_AWAL).map(k=>{const info=HARGA_INFO[k]||[k,"","",""];
   return `<label>${esc(info[0])} (Rp/${esc(info[1])})</label>
   <input data-harga="${k}" type="number" value="${S.harga[k]??HARGA_AWAL[k]}" ${internal()?"":"disabled"}>
   <p class="redup">Pasar: ${esc(info[2])} · ${esc(info[3])}</p>`;}).join("")}
  ${internal()?'<button onclick="simpanHarga()">Simpan katalog harga Indonesia</button>':""}</div>
  ${vNota()}${vFotoProgress()}${vGaleriFoto()}${vTampilanPanduan()}
  <div class="kartu"><h2>Data: ekspor / impor / demo</h2>
  <p class="redup">Data tersimpan lokal di HP ini (IndexedDB). Ekspor JSON buat backup/pindah HP. Mode static GitHub Pages — sinkron server menyusul.</p>
  <button class="kecil" onclick="eksporJSON()">⬇️ Ekspor JSON</button>
  <label>Impor JSON</label><input id="imporFile" type="file" accept="application/json">
  <button class="kecil sekunder" onclick="imporJSON()">⬆️ Impor</button>
  <button class="tombol-besar bahaya" onclick="hapusDemo()">🗑 Hapus data demo saja (data buatanmu tetap aman)</button>
  ${vSinkron()}</div>`;}
/* request material: minta -> setujui/tolak -> PO -> barang datang
   masuk stok. Tombol besar, bahasa lapangan, status selalu kelihatan. */
function vRequestMaterial(){const p=proyek();if(!p)return "";
  const daftar=(S.requestMaterial||[]).filter(r=>r.proyekId===p.id)
    .slice().sort((a,b)=>String(b.tanggal||"").localeCompare(String(a.tanggal||"")));
  const bahanTerdaftar=S.material.filter(m=>!m.terhapus);
  const editReq=daftar.find(r=>r.id===window._editRequest);
  const tombolStatus=r=>{
    if(!internal())return "";
    if(r.status==="menunggu")return `<div class="baris-tombol">
      <button onclick="setujuiRequestUI('${r.id}')">✅ Setujui</button>
      <button class="bahaya" onclick="tolakRequestUI('${r.id}')">⛔ Tolak</button></div>
      <div class="baris-tombol">
      <button class="sekunder" onclick="window._editRequest='${r.id}';render();gulirKe('formRequest')">✏️ Ubah request</button>
      <button class="bahaya" onclick="hapusRequestUI('${r.id}')">🗑 Hapus request</button></div>`;
    if(r.status==="disetujui")return `<div class="baris-tombol">
      <button onclick="buatPORequestUI('${r.id}')">🧾 Buat PO / catatan beli</button>
      <button class="sekunder" onclick="batalkanRequestUI('${r.id}')">↩️ Batalkan</button></div>`;
    if(r.status==="dipesan"||r.status==="diterima_sebagian")
      return `<div class="baris-tombol">
      <button onclick="terimaRequestUI('${r.id}')">📦 Barang datang, masukkan ke stok</button>
      ${r.status==="dipesan"?`<button class="sekunder" onclick="batalkanRequestUI('${r.id}')">↩️ Batalkan pesanan</button>`:""}</div>`;
    if(r.status==="ditolak"||r.status==="batal")
      return `<div class="baris-tombol">
      <button class="bahaya" onclick="hapusRequestUI('${r.id}')">🗑 Hapus request</button></div>`;
    return "";};
  return `<div class="kartu"><h2>🙋 Minta Barang (Request Material)</h2>
  <p class="besar">Alurnya: <strong>minta barang → disetujui → dibuatkan PO →
  barang datang langsung masuk stok</strong>. Tidak ada lagi minta barang
  cuma lewat omongan yang gampang lupa.</p>
  ${daftar.length?daftar.map(r=>`<div class="kartu-orang">
   <div class="nama-orang">${esc(r.namaMaterial)} — ${r.jumlah} ${esc(r.satuan)}</div>
   <div class="besar"><span class="badge">${esc(LABEL_STATUS_REQUEST[r.status]||r.status)}</span></div>
   <div class="besar">Diminta ${fmtTanggalID(r.tanggal)}${r.peminta?` oleh ${esc(r.peminta)}`:""}
    ${r.keperluan?`<br>Buat apa: ${esc(r.keperluan)}`:""}
    ${r.hargaPerkiraan?`<br>Perkiraan ${rp(r.hargaPerkiraan)}/${esc(r.satuan)} × ${r.jumlah} = <strong>${rp(Math.round(r.jumlah*r.hargaPerkiraan))}</strong>`:""}
    ${r.nomorPO?`<br>PO: <strong>${esc(r.nomorPO)}</strong>${r.pemasok?` · toko ${esc(r.pemasok)}`:""}`:""}
    ${r.jumlahDiterima?`<br>Sudah datang: ${r.jumlahDiterima} dari ${r.jumlah} ${esc(r.satuan)}`:""}
    ${r.alasanTolak?`<br>Alasan ditolak: ${esc(r.alasanTolak)}`:""}</div>
   ${tombolStatus(r)}
   <div class="baris-tombol">
    <button class="sekunder" onclick="kirimWARequestUI('${r.id}')">Kirim via WhatsApp</button>
   </div>
   <details class="lipat"><summary>Riwayat request ini</summary>
    ${(r.riwayat||[]).map(h=>`<div class="besar">${fmtTanggalID(h.tanggal)} · ${esc(LABEL_STATUS_REQUEST[h.status]||h.status)}${h.catatan?` — ${esc(h.catatan)}`:""}</div>`).join("")}
   </details></div>`).join(""):'<p class="besar">Belum ada yang minta barang.</p>'}
  ${internal()?`<details class="lipat" id="formRequest" ${editReq?"open":""}>
   <summary>${editReq?"✏️ Ubah request":"➕ Minta barang baru"}</summary>
   ${editReq?"":`<label>Barang yang sudah terdaftar (atau kosongkan, tulis nama baru di bawah)</label>
   <select id="rqMaterial"><option value="">— barang baru, tulis nama di bawah —</option>
   ${bahanTerdaftar.map(m=>`<option value="${m.id}">${esc(m.nama)} (${esc(m.satuan)})</option>`).join("")}</select>
   <label>Nama barang baru (kalau belum terdaftar)</label>
   <input id="rqNamaBaru" placeholder="mis. Semen 50 kg">
   <label>Satuan barang baru</label><input id="rqSatuan" value="pcs">`}
   <label>Jumlah yang diminta</label>
   <input id="rqJumlah" type="number" step="any" min="0" value="${editReq?.jumlah??""}">
   <label>Buat apa barangnya?</label>
   <input id="rqKeperluan" value="${esc(editReq?.keperluan||"")}" placeholder="mis. plafon kamar kurang">
   <label>Siapa yang minta?</label>
   <input id="rqPeminta" value="${esc(editReq?.peminta||"")}" placeholder="mis. Budi tukang plafon">
   <label>Perkiraan harga satuan (Rp, boleh kosong)</label>
   <input id="rqHarga" type="number" min="0" value="${editReq?.hargaPerkiraan??""}">
   <div class="baris-tombol">
    <button class="tombol-besar" onclick="simpanRequestUI()">${editReq?"Simpan perubahan request":"➕ Kirim request barang"}</button>
    ${editReq?'<button class="sekunder" onclick="window._editRequest=null;render()">Batal ubah</button>':""}
   </div></details>`:""}
  </div>`;}
window.simpanRequestUI=()=>{const data={jumlah:+$("#rqJumlah").value||0,
   keperluan:$("#rqKeperluan").value,peminta:$("#rqPeminta").value,
   hargaPerkiraan:+$("#rqHarga").value||0};
  let hasil;
  if(window._editRequest)hasil=editRequestMaterial(window._editRequest,data);
  else hasil=tambahRequestMaterial({...data,
    materialId:$("#rqMaterial").value||null,
    namaMaterial:$("#rqNamaBaru").value,satuan:$("#rqSatuan").value});
  if(!hasil)return toast("Pilih barang / isi nama barang dan jumlahnya dulu");
  window._editRequest=null;
  toast("Request barang terkirim, menunggu persetujuan");render();};
window.setujuiRequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Setujui minta ${r.jumlah} ${r.satuan} ${r.namaMaterial}?`))return;
  setujuiRequestMaterial(id);toast("Request disetujui, tinggal buat PO");render();};
window.tolakRequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  const alasan=prompt(`Tolak minta ${r.namaMaterial}. Alasannya apa?`,"");
  if(alasan==null)return;
  tolakRequestMaterial(id,alasan);toast("Request ditolak");render();};
window.buatPORequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  const pemasok=prompt("Beli di toko / pemasok mana?",r.pemasok||"");
  if(pemasok==null)return;
  const harga=prompt(`Harga satuan ${r.satuan} ${r.namaMaterial} (Rp):`,
    r.hargaPerkiraan||0);
  if(harga==null)return;
  const hasil=buatPORequestMaterial(id,{pemasok,
    hargaSatuan:+String(harga).replace(/[^\d]/g,"")||0});
  toast(hasil?`PO ${hasil.nomorPO} dibuat, total ${rp(hasil.totalPO)}`
    :"PO gagal dibuat");render();};
window.terimaRequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  const sisa=r.jumlah-(r.jumlahDiterima||0);
  const datang=prompt(`Berapa ${r.satuan} ${r.namaMaterial} yang datang? (sisa pesanan ${sisa})`,sisa);
  if(datang==null)return;
  const suratJalan=prompt("Nomor surat jalan (boleh kosong):","");
  if(suratJalan==null)return;
  const harga=prompt(`Harga satuan beli (Rp/${r.satuan}):`,r.hargaPerkiraan||0);
  if(harga==null)return;
  const hasil=terimaRequestMaterial(id,{
    jumlahDiterima:+String(datang).replace(",","."),
    suratJalan,hargaSatuan:+String(harga).replace(/[^\d]/g,"")||0});
  toast(hasil?(hasil.status==="diterima"
      ?"Barang lengkap, sudah masuk stok"
      :`Barang datang sebagian, sudah masuk stok. Sisa ${hasil.jumlah-hasil.jumlahDiterima} ${hasil.satuan}`)
    :"Tidak bisa: jumlah datang melebihi sisa pesanan");
  render();};
window.batalkanRequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Batalkan request ${r.jumlah} ${r.satuan} ${r.namaMaterial}?`))return;
  batalkanRequestMaterial(id);toast("Request dibatalkan");render();};
window.hapusRequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  if(!confirm(`Hapus request ${r.jumlah} ${r.satuan} ${r.namaMaterial}?`))return;
  toast(hapusRequestMaterial(id)?"Request dihapus"
    :"Tidak bisa dihapus: barang sudah masuk stok");
  if(window._editRequest===id)window._editRequest=null;render();};
window.kirimWARequestUI=id=>{const r=S.requestMaterial.find(x=>x.id===id);if(!r)return;
  window.open("https://wa.me/?text="+
    encodeURIComponent(teksRequestMaterialWA(r,proyek()?.nama)),"_blank");};
window.simpanMaterialUI=()=>{const data={nama:$("#mtNama").value,
   satuan:$("#mtSatuan").value,harga:+$("#mtHarga").value||0,
   stokMinimum:+$("#mtMinimum").value||0};
  const hasil=window._editMaterial?editMaterial(window._editMaterial,data)
    :tambahMaterialBaru(data);
  if(!hasil)return toast("Nama material diisi dulu");
  window._editMaterial=null;toast("Material tersimpan");render();};
window.hapusMaterialUI=id=>{const m=S.material.find(x=>x.id===id);if(!m)return;
  if(!confirm(`Hapus material "${m.nama}" dari daftar? Riwayat gerakan stoknya tetap tersimpan.`))return;
  hapusMaterial(id);if(window._editMaterial===id)window._editMaterial=null;
  toast("Material dihapus dari daftar");render();};
window.tambahStok=()=>{const jenis=$("#stJenis").value;
  const jumlah=$("#stJumlah").value===""?null:+$("#stJumlah").value;
  const hasil=tambahGerakanStok({materialId:$("#stMaterial").value,jenis,
   jumlah:jumlah??0,stokFisik:jenis==="opname"?jumlah:undefined,
   pemasok:$("#stPemasok").value,suratJalan:$("#stSuratJalan").value,
   hargaSatuan:+$("#stHargaSatuan").value||0});
  if(!hasil)return toast(jenis==="opname"
    ?"Isi stok fisik hasil hitung gudang (boleh 0)"
    :"Jumlah stok salah atau stok tidak cukup");
  toast(hasil.jenis==="opname"
    ?`Opname tersimpan, selisih ${hasil.selisih>0?"+":""}${hasil.selisih}`
    :"Gerakan stok tersimpan");render();};
window.editGerakanStokUI=id=>{const x=S.stok.find(v=>v.id===id);if(!x||x.batal)return;
  const label=x.jenis==="opname"?"Stok fisik hasil opname:":"Jumlah gerakan stok ini:";
  const jumlah=prompt(label,x.jenis==="opname"?(x.stokFisik??x.jumlah):x.jumlah);
  if(jumlah==null)return;
  const pemasok=prompt("Pemasok / toko (boleh kosong):",x.pemasok||"");
  if(pemasok==null)return;
  const suratJalan=prompt("Nomor surat jalan (boleh kosong):",x.suratJalan||"");
  if(suratJalan==null)return;
  const hargaSatuan=prompt("Harga satuan beli Rp (0 = kosong):",x.hargaSatuan||0);
  if(hargaSatuan==null)return;
  const nilai=+String(jumlah).replace(",",".");
  const hasil=editGerakanStok(id,{jumlah:nilai,stokFisik:nilai,pemasok,suratJalan,
    hargaSatuan:+String(hargaSatuan).replace(/[^\d]/g,"")||0});
  toast(hasil?"Gerakan stok diubah":"Tidak bisa: stok jadi minus");render();};
window.batalkanGerakanStokUI=id=>{const x=S.stok.find(v=>v.id===id);if(!x)return;
  const m=S.material.find(v=>v.id===x.materialId);
  if(!confirm(`Batalkan transaksi ${x.jenis} ${x.jumlah} ${m?.satuan||""} ${m?.nama||""}? Stok kembali seperti sebelum transaksi ini, catatan tetap tampil berlabel BATAL.`))return;
  const hasil=batalkanGerakanStok(id);
  toast(hasil?"Transaksi dibatalkan, stok kembali seperti sebelum"
    :"Tidak bisa dibatalkan: stok jadi minus (barang sudah terpakai)");
  render();};
window.hapusGerakanStokUI=id=>{if(!confirm("Hapus gerakan stok ini?"))return;
  toast(hapusGerakanStok(id)?"Gerakan stok dihapus"
    :"Tidak bisa dihapus: stok jadi minus");render();};
window.tambahProgres=()=>{S.progres.push({id:uid(),proyekId:proyekAktif,item:$("#pgItem").value,
  persen:+$("#pgPersen").value||0,catatan:$("#pgCatatan").value,tanggal:hariIni()});
  simpan();toast("Progres tersimpan");render();};
window.simpanTerminUI=()=>{const data={nama:$("#tmNama").value,
   persen:+$("#tmPersen").value||0,jumlah:+$("#tmJumlah").value||0,
   status:$("#tmStatus").value,tanggalJatuhTempo:$("#tmJatuhTempo")?.value||""};
  const hasil=window._editTermin?editTermin(window._editTermin,data)
    :tambahTerminBaru(data);
  if(!hasil)return toast("Nama termin diisi dulu");
  window._editTermin=null;toast("Termin tersimpan");render();};
window.hapusTerminUI=id=>{const t=S.termin.find(x=>x.id===id);if(!t)return;
  if(!confirm(`Hapus termin "${t.nama}" (${rp(t.jumlah)})?`))return;
  hapusTermin(id);if(window._editTermin===id)window._editTermin=null;
  toast("Termin dihapus");render();};
window.simpanKasUI=()=>{const data={jenis:$("#ksJenis").value,
   jumlah:+$("#ksJumlah").value||0,keterangan:$("#ksKet").value,
   kategori:$("#ksKategori").value};
  const hasil=window._editKas?editKas(window._editKas,data):tambahKasBaru(data);
  if(!hasil)return toast("Jumlah kas harus lebih dari 0");
  window._editKas=null;toast("Kas tersimpan");render();};
window.tambahKas=()=>window.simpanKasUI();
window.hapusKasUI=id=>{const k=S.kas.find(x=>x.id===id);if(!k)return;
  if(!confirm(`Hapus kas ${k.jenis} ${rp(k.jumlah)}${k.keterangan?` (${k.keterangan})`:""}?`))return;
  hapusKas(id);if(window._editKas===id)window._editKas=null;
  toast("Kas dihapus");render();};
window.simpanTarifTemplate=()=>{document.querySelectorAll("[data-tarif]").forEach(el=>{
   const [bidang,tingkat]=el.dataset.tarif.split(":");
   if(bidang&&tingkat)ubahTarifTemplate(bidang,tingkat,+el.value||0);});
  toast("Upah umum tersimpan");render();};
window.resetTarifTemplateUI=()=>{
  if(!confirm("Kembalikan semua upah umum ke bawaan? Upah per orang tidak berubah."))return;
  resetTarifTemplate();toast("Upah umum kembali bawaan");render();};
window.simpanHarga=()=>{document.querySelectorAll("[data-harga]").forEach(el=>S.harga[el.dataset.harga]=+el.value||0);
  simpan();toast("Katalog harga Indonesia tersimpan, kalkulator ikut berubah");};
window.eksporJSON=()=>{const blob=new Blob([JSON.stringify(S,null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);
  a.download="bangunku-backup-"+hariIni()+".json";a.click();URL.revokeObjectURL(a.href);};
window.imporJSON=async()=>{const f=$("#imporFile").files[0];if(!f)return toast("Pilih file JSON dulu");
  try{const data=JSON.parse(await f.text());if(!data.proyek)throw new Error("bukan backup BangunKu");
   S={...stateKosong(),...data};migrasiLapanganV4(S);proyekAktif=S.proyek[0]?.id||null;simpan();toast("Impor berhasil");render();}
  catch(e){toast("Impor gagal: "+e.message);}};
window.hapusDemo=()=>{
  if(!confirm("Hapus data demo saja?\n\nProyek demo dan semua catatan di dalamnya akan dihapus.\nProyek, pekerja, dan data lain buatanmu TIDAK dihapus.\n\nLanjut hapus demo?"))return;
  const hasil=hapusDataDemo();
  if(!hasil.adaDemo)return toast("Tidak ada data demo — data buatanmu tidak diubah");
  toast(`Data demo terhapus (${hasil.dihapus} catatan). Data buatanmu tetap aman`);
  if(!proyek())view="dashboard";
  render();};

let _viewTerakhir=null;
function render(){terapkanTampilan();const app=$("#app");
  const gantiMenu=_viewTerakhir!==view;
  const posisiScroll=gantiMenu?0:(window.scrollY||0);
  _viewTerakhir=view;
  app.innerHTML={dashboard:vDashboard,absen:vAbsen,bayar:vBayar,kalkulator:vKalkulator,
    rabrap:vRabRap,lainnya:vLainnya}[view]();
  ikatPilihanProyek();if(view==="kalkulator")isiInputKalkulator();
  const ft=$("#ftJenis");if(ft)ft.onchange=()=>{$("#ftInput").innerHTML=inputFoto(ft.value);};
  document.querySelectorAll(".tabbar button").forEach(b=>b.classList.toggle("aktif",b.dataset.view===view));
  segarkanPemilihPeran();
  try{window.scrollTo?.(0,posisiScroll);}catch(e){}}
document.querySelectorAll(".tabbar button").forEach(b=>b.onclick=()=>{view=b.dataset.view;render();});
function segarkanPemilihPeran(){
  try{
    const sel=$("#pilihPeran");if(!sel||!S)return;
    sel.value=peran();
    const wrap=$("#bidangTukangWrap");
    if(wrap)wrap.hidden=peran()!=="tukang";
    const selBidang=$("#pilihBidangTukang");
    if(selBidang){
      selBidang.innerHTML=daftarBidang().map(b=>
        `<option value="${b}">${esc(labelBidang(b))}</option>`).join("");
      selBidang.value=bidangTukangSaya();}
  }catch(e){/* stub tes tanpa DOM penuh */}}
$("#pilihPeran").onchange=()=>{
  aturPeranSaya($("#pilihPeran").value,bidangTukangSaya());
  hasilKalkulator=null;window._klJenis=null;
  segarkanPemilihPeran();render();};
const _selBidangHeader=$("#pilihBidangTukang");
if(_selBidangHeader)_selBidangHeader.onchange=()=>
  window.pilihBidangTukang(_selBidangHeader.value);
const _btnBidangHeader=$("#tambahBidangHeader");
if(_btnBidangHeader)_btnBidangHeader.onclick=()=>
  window.tambahBidangCustomUI();
function statusOnline(){$("#statusOffline").textContent=navigator.onLine?"online · data lokal di HP ini":"offline · tetap bisa dipakai";}
addEventListener("online",statusOnline);addEventListener("offline",statusOnline);
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
muatState().then(()=>{if(S.demo&&S.proyek[0]&&!S.periode.length&&S.absen.length)hitungBayarMingguan(S.proyek[0].id,S.absen.map(a=>a.tanggal).sort()[0]);statusOnline();const awal=location.hash.replace("#","");
  if(["dashboard","absen","bayar","kalkulator","rabrap","lainnya"].includes(awal))view=awal;render();});
