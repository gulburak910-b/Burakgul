import { type Book } from '../types';

export const HERO_READING_DESK = '/src/assets/images/hero_reading_desk_1797958632659.jpg';

export const CURATED_BOOKS: Book[] = [
  {
    id: 'bogazda-bir-kis-sabahi',
    title: "Boğaz'da Bir Kış Sabahı",
    author: 'Selim Karahan',
    category: 'Roman',
    year: '2024',
    coverImage: '/src/assets/images/cover_bogaz_kis_1797958633213.jpg',
    coverAccent: '#1E3A5F',
    estimatedMinutes: 18,
    summary:
      'Sisli bir Ocak sabahında Üsküdar iskelesinde başlayan ve bir sahafın raflarında unutulmuş ince bir defterin peşine düşen sakin bir İstanbul hikâyesi.',
    chapters: [
      {
        id: 'ch-1',
        order: 0,
        title: 'Bölüm 1: İlk Vapurun Düdüğü',
        content: `Ocak ayının son haftasıydı ve şehir, denizin üzerinden ağır ağır yükselen solgun bir sis perdesinin altına çekilmişti. Üsküdar iskelesinde bekleyen birkaç yolcu, yakalarını yukarı kaldırıp nefeslerinin havada bıraktığı beyaz izleri seyrediyordu. Henüz güneş görünmemişti; ama karşı kıyıda, minarelerin ince uçlarında sabahın yaklaştığını haber veren kurşuni bir aydınlık vardı.

Halit Bey, kalın paltosunun cebinden eski gümüş saatini çıkardı. Altı kırk beşe geliyordu. Yirmi sekiz yıldır aynı saatte bu iskelede durmuş, aynı kahverengi evrak çantasını dizinin yanına bırakmış, aynı vapurun yanaşırken çıkarttığı derinden sarsıntıyı beklemişti. Ne zaman kış bastırsa, şehirdeki acele biraz olsun diner, herkes sesini alçaltırdı.

Vapurun düdüğü sisin içinde yumuşayıp boğuk bir çınlamaya dönüştü. İskele görevlisi halatı demir babaya dolarken, Halit Bey tahta merdivenlerden güverteye geçti. İç salon sıcaktı; çay ocağından yükselen ince buhar, buğulanmış camlara yaslanıp dışarı bakanların yüzlerini yarı yarıya gizliyordu. Bir köşe masaya oturdu ve önüne konulan ince belli bardağı iki avucunun arasına aldı.

Tam karşısında oturan genç bir kadın, dizlerinin üzerindeki bez çantadan sararmış, kenarları yıpranmış bir cep defteri çıkardı. Kapağında yalnızca mürekkeple atılmış kısa bir çizgi ve solmuş bir tarih vardı: 1948. Halit Bey o el yazısını hemen tanıyamasa da defterin cilt biçimini çok iyi biliyordu; bu, gençliğinde Beyazıt'taki bir ciltçinin yaptığı keten sırtlı defterlerden biriydi.`,
      },
      {
        id: 'ch-2',
        order: 1,
        title: 'Bölüm 2: Sahafın Arka Odası',
        content: `Eminönü'ne indiklerinde hava biraz açılmıştı. Martılar hâlâ vapurun bıraktığı beyaz köpüğün etrafında dönüp duruyordu. Halit Bey, tramvay yolunu geçip dar sokakların gölgesine daldı. Eski hanların avlularından taşan sedir ağacı ve nemli kâğıt kokusu ona her zaman çocukluğunun kış akşamlarını hatırlatırdı.

Dükkânın kapısındaki pirinç çıngırak, omuzlarını silkeleyip içeri girdiğinde hafifçe öttü. Raflar tavana kadar kitapla doluydu; bazıları sırtı altın varaklı ciltler, bazılarıysa yalnızca iplikle tutturulmuş ince dergi sayıları. Tezgâhın arkasındaki yaşlı sahaf gözlüğünü alnına itti ve gülümsedi.

"Erkencisin bugün Halit," dedi. "Sis vapurları geciktirmemiş."

"Vapur vaktinde geldi de, aklım bir defterde kaldı," diye yanıtladı Halit Bey paltosunu çıkarırken. "Vapurda karşımda oturan birinde gördüm. Keten sırtlı, gri kapaklı, kenarları elle kesilmiş. Şükrü Usta'nın işine benziyordu."

Sahaf kısa bir süre düşündü, sonra kalkıp arka odaya açılan dar perdenin ardına geçti. Birkaç dakika sonra elinde kurdeleyle bağlanmış ince bir paketle döndü. "Şükrü Usta dükkânını kapattığında bana üç defter bırakmıştı. Birini ben tuttum, birini geçen yıl bir ressam aldı. Üçüncüsünü ise raftan indirmemiştim. Ama içindeki yazılar benim değil."`,
      },
      {
        id: 'ch-3',
        order: 2,
        title: 'Bölüm 3: Kurşun Kalem Notları',
        content: `Kurdeleyi çözdüklerinde kâğıdın arasından kuru bir ıhlamur yaprağı masaya düştü. Defterin ilk sayfası boş bırakılmıştı. İkinci sayfada ise ince, eğimli bir kurşun kalem yazısıyla kısa bir cümle yazılıydı: "İnsan bir şehri en çok yürürken değil, durup dinlerken tanır."

Halit Bey sayfaları yavaşça çevirdi. Sayfaların bazılarında Boğaz'ın farklı semtlerinden alınmış küçük saat notları vardı: Kuzguncuk'ta akşam ezanından önceki yirmi dakika, Kanlıca iskelesinin sol bankında duyulan rüzgâr, Bebek sırtlarındaki taş duvara vuran sabah güneşi. Her notun altında yalnızca bir tarih ve bir kelime duruyordu: sessizlik, tuz, çınar, bekleyiş.

"Bu bir günlük değil," dedi Halit Bey alçak sesle. "Bir tür harita gibi. Ama yolları değil, vakitleri gösteriyor."

Sahaf başını salladı. "Bazen kitaplar da öyle değil midir? Okuduğumuz sayfalar bizi bir yere götürmekten çok, kendi içimizde unuttuğumuz bir saati geri çağırır. Belki vapurda gördüğün o genç kadın da aynı haritanın başka bir parçasını taşıyordur."`,
      },
      {
        id: 'ch-4',
        order: 3,
        title: 'Bölüm 4: Akşamüstü Çayları',
        content: `Öğleden sonra sis tamamen dağılmış, denizin yüzü açık mavi bir cam gibi parlamıştı. Halit Bey defteri cebine değil, çantasının iç gözüne özenle yerleştirdi. Han avlusundan çıkarken saatine baktı; dönüş vapuruna henüz bir saat vardı.

Sahaflar Çarşısı'ndan yürüyerek Karaköy'e doğru indi. Köprünün üzerindeki balıkçılar kovalarını yanlarına çekmiş, ince rüzgâra rağmen sessizce oltalarının ucunu izliyordu. O an defterdeki son sayfalardan birini hatırladı: "Büyük şehirler insanı yalnız bırakmaz, yalnızca yavaş bakmasını bekler."

İskelenin yanındaki küçük çay ocağında iki tabure boştu. Halit Bey oturdu, bir çay söyledi ve cebinden kendi küçük kalemini çıkardı. Defterin boş kalan ilk yaprağına değil, kendi cebindeki fişin arkasına o günün saatini ve gördüğü rengi yazdı: "Kurşuni sabah, açık mavi ikindi. Dönüşte ıhlamur kokusu."`,
      },
      {
        id: 'ch-5',
        order: 4,
        title: 'Bölüm 5: Dönüş Yolunda',
        content: `Akşam vapuru iskeleden ayrılırken karşı yakadaki evlerin pencerelerinde sarı ışıklar birer birer yanmaya başladı. Deniz sabahki kadar durgun değildi; hafif bir lodos teknenin başını usulca kaldırıp indiriyordu.

Halit Bey alt salonun kapısında durdu. Sabah gördüğü genç kadın bu kez dış güvertede, korkuluğa yaslanmış suyu seyrediyordu. Boynunda yün bir atkı vardı ve elindeki defter kapalıydı. Halit Bey bir an duraksadı, sonra ağır adımlarla yanına yaklaşıp çantasındaki defteri çıkardı.

"Affedersiniz," dedi nazikçe. "Sabah elinizdeki defteri gördüm. Sanırım benimki de aynı ustanın elinden çıkma."

Kadın dönüp baktığında gözlerinde şaşkınlıktan çok, eski bir tanıdığa rastlamış gibi sıcak bir sükûnet belirdi. İki defteri korkuluğun üzerinde yan yana koydular; gri keten sırtları akşam ışığında birbirinin devamı gibi görünüyordu. Hiç acele etmeden, vapur Üsküdar'a yaklaşana dek tek bir cümleyle yetindiler: bazı hikâyeler bittiği yerde değil, bir başkasına dokunduğu yerde başlardı.`,
      },
    ],
  },
  {
    id: 'siyah-cay-ve-zaman',
    title: 'Siyah Çay ve Zaman',
    author: 'Defne Yalçın',
    category: 'Deneme',
    year: '2025',
    coverImage: '/src/assets/images/cover_siyah_cay_1797958631982.jpg',
    coverAccent: '#7C4A21',
    estimatedMinutes: 14,
    summary:
      'Gündelik hayatın küçük duraklarını, beklemeyi, ışığın masa üzerindeki hareketini ve okumanın ritmini ele alan dingin denemeler.',
    chapters: [
      {
        id: 'cay-1',
        order: 0,
        title: '1. Bekleme Sanatı',
        content: `Modern dünya bize beklemeyi kayıp bir zaman olarak öğretti. Asansörün gelmesini, suyun kaynamasını, bir sayfanın açılmasını sabırsızlıkla izliyoruz. Oysa zihnin gerçekten nefes alabildiği anların çoğu, iki iş arasındaki o küçücük boşluklarda gizlidir.

Çayın demlenmesini beklerken yapılan hiçbir şey yoktur aslında. Ne bir ekranın bildirimine cevap verilir ne de yarının planı tamamlanır. Yalnızca mutfağın sessizliğinde suyun tıkırtısı dinlenir ve dışarıdaki ağacın yaprakları sayılır. Bu kısa duraklama, günün gürültüsünü süzgeçten geçiren ince bir perde gibidir.

Bir kitabı okumak da temelde bu sabırlı bekleyişin kardeşidir. Hızlıca sonunu öğrenmek için sayfaları çeviren okur, hikâyenin asıl sesini kaçırır. Kelimelerin ağırlığı, acele etmeden yan yana getirildiğinde ortaya çıkar.`,
      },
      {
        id: 'cay-2',
        order: 1,
        title: '2. Masa Üzerindeki Gölge',
        content: `Sabahın dokuzunda çalışma masasının sol köşesine düşen pencere ışığı, öğlene doğru sessizce kitapların sırtına kayar. Kimse bunu fark etmez; çünkü saatlerimiz rakamlarla konuşur, gölgelerle değil.

Oysa evlerimizdeki en güvenilir takvim, duvarın üzerinde yürüyen ışıktır. Kışın alçak ve solgun, baharda hızlı ve telaşlı, yazın ise uzun ve ağır ilerler. Bir odada uzun saatler geçirip okuduğunuzda, güneşin odadaki yolculuğu kitabın bölümlerine karışır. Yıllar sonra o kitabı tekrar elinize aldığınızda, hangi paragrafta ikindi gölgesinin sayfanın yarısını örttüğünü bile hatırlayabilirsiniz.`,
      },
      {
        id: 'cay-3',
        order: 2,
        title: '3. Kenar Notları',
        content: `Yeni bir kitabın tertemiz, el değmemiş sayfaları saygı uyandırır. Ama bir kütüphanede en çok dönüp baktığımız kitaplar, kenarlarına ince kurşun kalem izleri düşmüş, birkaç satırının altı çizilmiş olanlardır.

Bir cümlenin altını çizmek, yazarla aynı masaya oturup "bu sözü ben de duydum" demektir. Yıllar sonra aynı sayfaya döndüğünüzde ise genç hâlinizle sessiz bir sohbete başlarsınız. Belki artık o cümle size o kadar şaşırtıcı gelmez, ama onu çizdiğiniz günü hatırlamak başlı başına bir hatıradır.`,
      },
      {
        id: 'cay-4',
        order: 3,
        title: '4. Son Yordam',
        content: `Akşam çökerken evin lambaları yakılır. Gün boyunca dışarıda kalan sesler yavaş yavaş kapının ardında durur. Masada yarım kalmış bir bardak çay, açık bir kitap ve sessiz bir defter kalır.

İyi bir okuma akşamının tek kuralı vardır: bitirmek zorunda hissetmemek. İki sayfa okuyup kapağı kapatmak da, sabaha kadar bölüm bölüm ilerlemek de aynı kıymettedir. Önemli olan, o sayfalar arasında geçirdiğiniz zamanın yalnızca size ait kalmasıdır.`,
      },
    ],
  },
  {
    id: 'anadolu-masallari',
    title: 'Anadolu Masalları',
    author: 'Geleneksel Derleme',
    category: 'Öykü',
    year: 'Sözlü Gelenek',
    coverImage: '/src/assets/images/cover_anadolu_masal_1797958632077.jpg',
    coverAccent: '#1B3554',
    estimatedMinutes: 15,
    summary:
      'Bozkırın akşamlarından, nar ağaçlarının gölgesinden ve eski yol hikâyelerinden süzülüp gelen dört sade halk masalı.',
    chapters: [
      {
        id: 'masal-1',
        order: 0,
        title: 'Üç Nar Ağacı',
        content: `Bir varmış, bir yokmuş; dağların ardında suyu serin, rüzgârı yumuşak bir vadi varmış. Vadinin en ucunda yaşlı bir bahçıvan yaşar, her sabah güneş doğmadan önce bahçesindeki üç nar ağacını sularmış. Ağaçlardan biri meyve verir, biri çiçek açar, üçüncüsü ise yalnızca kuşlara gölge edermiş.

Günlerden bir gün köye genç bir yolcu gelmiş. Bahçenin taş duvarına yaslanıp dinlenirken bahçıvana sormuş: "Amca, üçüncü ağacı neden tutuyorsun? Ne çiçeği var ne meyvesi."

Yaşlı adam kovasını yere bırakıp gökyüzüne bakmış. "Meyve veren karın doyurur evlat," demiş. "Çiçek açan göz sevindirir. Ama şu üçüncüsü olmasa, yoldan geçen yorgunlar nerede soluklanacak?" Yolcu o gün anladığı şeyi yıllarca gittiği her şehre taşımış.`,
      },
      {
        id: 'masal-2',
        order: 1,
        title: 'Tuz ve Sabır',
        content: `Uzak diyarların birinde adil ama aceleci bir tüccar yaşarmış. Üç oğluna birer kese altın verip "Bana bir yıl sonra en kalıcı olan şeyi getirin" demiş. Büyük oğul ipek kumaşlar, ortanca oğul kıymetli taşlar almış. Küçük oğul ise dağ köylerinin taş fırınlarından geçip evlere uğramış, sonunda babasına yalnızca küçük bir avuç kaya tuzu getirmiş.

Tüccar önce şaşırmış, sonra gülümsemiş. "İpek solar, taşlar kasa içinde unutulur. Ama tuz sofradaki her lokmaya tat katar ve eksikliği hemen anlaşılır." O günden sonra evlerinde hiçbir şeye yalnızca parlaklığına bakıp değer biçmez olmuşlar.`,
      },
      {
        id: 'masal-3',
        order: 2,
        title: 'Taş Köprü',
        content: `İki köyü birbirinden ayıran geniş bir nehir varmış. Köylüler yıllarca salla karşıya geçer, nehir taştığında haftalarca haberleşemezmiş. Bir yaz sonunda yaşlı bir duvar ustası nehrin kenarına gelip tek başına taş toplamaya başlamış.

Köylüler önce gülüp geçmiş: "Tek başına bu nehre köprü mü kurulur?" Usta hiç kızmamış; her gün beş taşı yontup yerine koymuş. İkinci ayın sonunda çocuklar taş taşımaya gelmiş, kış bitmeden iki köyün gençleri omuz omuza çalışmaya başlamış. Bahar geldiğinde köprü açılmış; kimse ilk taşı kimin koyduğunu sormamış ama herkes suyun üstünden korkmadan yürümüş.`,
      },
      {
        id: 'masal-4',
        order: 3,
        title: 'Gece Feneri',
        content: `Geceleri çok karanlık olan bir dağ geçidinde, tepedeki kulübede oturan görmeyen bir ihtiyar yaşarmış. Ama her akşamüstü, güneş batar batmaz kapısının önüne yağ lambasını yakıp asarmış.

Bir gece tipide yolunu kaybetmiş bir kervan, ışığı görüp sağ salim geçidi aşmış. Kervanbaşı ihtiyarın kapısını çalıp sormuş: "Sen ışığı görmüyorsun, neden her akşam yakıyorsun?" İhtiyar sıcacık gülümsemiş: "Benim görmem gerekmiyor evlat. Karanlıkta yürüyenler beni görsün, bana yeter."`,
      },
    ],
  },
  {
    id: 'yunus-emreden-secmeler',
    title: "Yunus Emre'den Seçmeler",
    author: 'Yunus Emre',
    category: 'Şiir',
    year: 'XIII–XIV. Yüzyıl',
    coverImage: '/src/assets/images/cover_yunus_siir_1797958631889.jpg',
    coverAccent: '#4B5E4E',
    estimatedMinutes: 10,
    summary:
      'Türkçenin en duru sesinden sevgi, tevazuu, insan ve gönül üzerine zamansız şiir ve beyit seçmeleri.',
    chapters: [
      {
        id: 'yunus-1',
        order: 0,
        title: 'İlim İlim Bilmektir',
        content: `İlim ilim bilmektir
İlim kendin bilmektir
Sen kendini bilmezsin
Ya nice okumaktır

Okumaktan mana ne
Kişi Hakk'ı bilmektir
Çün okudun bilmezsin
Ha bir kuru emektir

Okudum bildim deme
Çok taat kıldım deme
Eğer Hak bilmez isen
Abes yere yelmektir

Yunus Emre der hoca
Gerekse bin var hacca
Hepisinden iyice
Bir gönüle girmektir`,
      },
      {
        id: 'yunus-2',
        order: 1,
        title: 'Gelin Tanış Olalım',
        content: `Gelin tanış olalım
İşi kolay kılalım
Sevelim sevilelim
Dünya kimseye kalmaz

Yunus sözün anlarsan
Ma'nisini dinlersen
Sana iyi dirlik gerek
Bunda kimseler kalmaz

Bir kez gönül yıktın ise
Bu kıldığın namaz değil
Yetmiş iki millet dahi
Elin yüzün yumaz değil`,
      },
      {
        id: 'yunus-3',
        order: 2,
        title: 'Söz Ola',
        content: `Söz ola kese savaşı
Söz ola bitire başı
Söz ola ağulu aşı
Bal ile yağ ede bir söz

Keleci bilen kişinin
Yüzünü ağ ede bir söz
Sözü pişirip diyenin
İşini sağ ede bir söz

Söz ola yavru bülbülü
Gül bahçesine ilete
Kişi bile söz demini
Demeye sözün kemini`,
      },
      {
        id: 'yunus-4',
        order: 3,
        title: 'Bana Seni Gerek Seni',
        content: `Aşkın aldı benden beni
Bana seni gerek seni
Ben yanarım dün ü günü
Bana seni gerek seni

Ne varlığa sevinirim
Ne yokluğa yerinirim
Aşkın ile avunurum
Bana seni gerek seni

Yunus'durur benim adım
Gün geçtikçe artar odum
İki cihanda maksudum
Bana seni gerek seni`,
      },
    ],
  },
  {
    id: 'fenerin-oteki-yakasi',
    title: 'Fenerin Öteki Yakası',
    author: 'Mert Aksoy',
    category: 'Öykü',
    year: '2025',
    coverImage: '/src/assets/images/cover_fener_yaka_1797958634165.jpg',
    coverAccent: '#2C4257',
    estimatedMinutes: 16,
    summary:
      'Kıyı kasabalarında, tuzlu rüzgârın ve taş evlerin arasında geçen dört hüzünlü ama umutlu öykü.',
    chapters: [
      {
        id: 'fener-1',
        order: 0,
        title: 'Fener Bekçisinin Defteri',
        content: `Kasabanın en ucundaki beyaz taş fener, haritalarda yalnızca küçük bir nokta olarak görünürdü. Rüzgârın en sert estiği akşamlarda bile ışığı her altı saniyede bir denizin koyu sırtını tarardı.

Bekçi Nuri kırk yıl boyunca her gece rüzgârın yönünü, dalga yüksekliğini ve geçen yük gemilerinin ışıklarını aynı siyah kaplı deftere yazdı. Çocukları şehre taşındığında herkes onun da ineceğini sandı. Ama Nuri, "Burası sessiz değil ki," diyordu. "Rüzgârın sesini okumayı bilen insan hiç yalnız kalmaz."`,
      },
      {
        id: 'fener-2',
        order: 1,
        title: 'Tuz Kokulu Postacı',
        content: `Kış aylarında adaya vapur yalnızca salı ve cuma günleri uğrardı. Postacı Kerim'in çantasında mektuptan çok, eczaneden alınan ilaç paketleri, torunların çizdiği renkli resimler ve kalın gazete ekleri bulunurdu.

İskelede onu bekleyenler yalnızca bir kâğıt parçası beklemezdi; şehrin havasını, vapurda konuşulanları ve biraz da iyi haber umudunu beklerdi. Kerim her kapıda beş dakika durur, ayaküstü bir haber bırakır ve bir sonraki taş sokağa doğru yürürdü.`,
      },
      {
        id: 'fener-3',
        order: 2,
        title: 'Kıyıdaki Kayık',
        content: `Mavi boyası güneşten solmuş küçük kayık üç yıldır kumun üzerinde ters yatıyordu. Kasabanın çocukları yazları onun gölgesinde deniz kabuklarını dizip oyunlar oynardı. Bir nisan sabahı marangoz Tarık elinde zımpara ve taze mavi boya kutusuyla geldi.

"Denize mi inecek?" diye sordu geçen balıkçı. Tarık başını salladı. "İnmesine inecek de, asıl derdim ahşabın kıştan çıkması. İyi bakılan her şey bir gün yeniden yüzmeye hazırdır."`,
      },
      {
        id: 'fener-4',
        order: 3,
        title: 'Akşam Sularında',
        content: `Güneş batıp da gökyüzü çelik mavisine döndüğünde kıyıdaki bütün sesler aynı anda yavaşlar. Bir teknenin motoru uzaktan tekdüze bir nabız gibi duyulur. Limon ağaçlarının arasından gelen hafif rüzgâr, açık pencereden içeri süzülüp masadaki kitap sayfalarını hafifçe kıpırdatır. İşte tam o an, uzaklara gitmekten çok burada kalmanın ne demek olduğunu anlarsınız.`,
      },
    ],
  },
  {
    id: 'sessiz-kutuphane',
    title: 'Sessiz Kütüphane',
    author: 'Zeynep Arslan',
    category: 'Roman',
    year: '2026',
    coverAccent: '#262624',
    estimatedMinutes: 14,
    summary:
      'Eski bir taş binanın üst katındaki küçük bir kütüphanede görev yapan iki okurun mevsimler boyu süren kitap değiş tokuşu.',
    chapters: [
      {
        id: 'sk-1',
        order: 0,
        title: 'Bölüm 1: C Katı',
        content: `Kütüphanenin üçüncü katına çıkan ahşap merdivenler, her adımda ince bir gıcırtıyla ziyaretçisini karşılardı. Zemin kattaki kalabalık çalışma masalarının aksine bu katta yalnızca dört geniş meşe masa ve duvar boyunca uzanan numaralı raflar vardı.

Elif burada her çarşamba ödünç alınan kitapları kontrol eder, sırtları gevşeyen ciltleri ayırır ve pencereden giren solgun ışığı severdi. Rafların en sakin köşesinde ise çoğunlukla kimsenin açmadığı seyahat günlükleri ve eski deneme kitapları dururdu.`,
      },
      {
        id: 'sk-2',
        order: 1,
        title: 'Bölüm 2: Bırakılan Kâğıt Parçası',
        content: `Ekim ayının ilk çarşambasında, iade kutusundan çıkan gri kapaklı bir kitabın içinden ince bir kitap ayracı düştü. Kâğıdın arkasında düzgün bir el yazısıyla yalnızca bir kitap adı ve şu satır yazılıydı: "Bunu sevdiyseniz, alt raftaki 'Gölgenin Coğrafyası'nı da açın."

Elif merakla alt rafa eğildi ve tozlanmış mavi cildi çıkardı. Kendi kendine gülümsedi; kütüphaneler bazen insanları yüz yüze getirmeden de dost ederdi.`,
      },
      {
        id: 'sk-3',
        order: 2,
        title: 'Bölüm 3: Kış Rafı',
        content: `Haftalar geçtikçe o küçük notlar düzenli bir alışkanlığa dönüştü. Ne isimler yazıldı ne de bir buluşma saati istendi. Yalnızca kitapların arasına bırakılan iki cümlelik izlenimler: hangi bölümün yağmurlu bir pazar gününe yakıştığı, hangi öykünün sonunun beklenmedik biçimde açıldığı.

Kasım ayında kar yağdığında Elif en sevdiği şiir kitabını masanın sol köşesine bıraktı ve içine ince bir kâğıt iliştirdi: "Soğuk günler için kısa, sıcak dizeler."`,
      },
      {
        id: 'sk-4',
        order: 3,
        title: 'Bölüm 4: Açık Pencere',
        content: `Bahar geldiğinde kütüphanenin yüksek pencereleri aylardan sonra ilk kez aralandı. İçeri dolan ılık hava eski kâğıt kokusuyla karıştı. Elif masasına oturup yeni gelen kitapları dizerken, yıllar içinde biriken bütün notların tek bir büyük kitap gibi olduğunu düşündü. Okumak yalnız bir eylem gibi görünse de, satırların arasında her zaman bir başkasının sesi yankılanıyordu.`,
      },
    ],
  },
];

export const ALL_COVER_ACCENTS = [
  '#1E3A5F',
  '#262624',
  '#4B5E4E',
  '#7C4A21',
  '#5A3942',
  '#2C4257',
];
