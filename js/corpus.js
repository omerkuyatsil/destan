(function (global) {
  "use strict";

  var DISTRACTOR_LABELS = {
    ANATOMICAL: "Anatomik Sapma (D1)",
    EQUIPMENT: "Arkaik Donanım / Mekân Sapması (D2)",
    COSMIC: "Kozmik / Mitolojik Nitelik Sapması (D3)"
  };

  var EPICS = {
    oguz_kagan: {
      id: "oguz_kagan",
      title: "Oğuz Kağan Destanı",
      circle: "Hun-Altay Dairesi",
      summary:
        "Oğuz Kağan Destanı, Büyük Hun İmparatoru Mete Han’ın doğması, büyümesi, ülkesini genişletip çocukları arasında paylaştırmasını anlatır."
    },
    alp_er_tunga: {
      id: "alp_er_tunga",
      title: "Alp Er Tunga Destanı",
      circle: "Saka Türkleri Dairesi",
      summary:
        "Saka Türklerinin efsanevi hükümdarı Alp Er Tunga’nın İranlılarla yaptığı uzun soluklu savaşları, yurdunu savunma mücadelesini ve bir hile sonucu öldürülmesinin ardından halkta bıraktığı derin yası konu alır. Destanın bu çekirdek anlatısı, Türk edebiyatındaki en eski ağıt örneklerinden olan Alp Er Tunga Sagusu ile günümüze taşınır."
    },
    manas: {
      id: "manas",
      title: "Manas Destanı",
      circle: "Kırgız Bozkır Dairesi",
      summary:
        "Kırgız Türklerinin bağımsızlık ve birlik mücadelesini kahraman Manas ile kırk yiğidinin (çorolarının) dış düşmanlara karşı verdiği destansı savaşlar etrafında konu alır. Anlatı, Manas’ın ardından oğlu Semetey ve torunu Seytek’in de aynı ideal ve yurdu savunma çizgisini sürdürmesiyle kuşaklar boyu devam eder."
    },
    dede_korkut: {
      id: "dede_korkut",
      title: "Dede Korkut Hikâyeleri",
      circle: "Oğuznâme Dairesi",
      summary:
        "Oğuz Türklerinin yaşam biçimini, törelerini, inançlarını, yiğitliklerini ve insanî değerlerini konu alır. Eserde Oğuzların iç-dış mücadeleleri, olağanüstü güçlere karşı verdiği savaşlar ve aile içi değerler gibi konular işlenmiştir."
    },
    battal_gazi: {
      id: "battal_gazi",
      title: "Battal Gazi Destanı",
      circle: "Anadolu-Gaza Dairesi",
      summary:
        "8. yüzyılda Emeviler döneminde Bizans'a karşı savaşan Müslüman Arap komutan Abdullah el-Battal'ın, Anadolu'nun Türkleşmesi ve İslamlaşması sürecinde Türk halk muhayyilesinde alp-eren tipine dönüştürülerek anlatıldığı kahramanlık destanıdır."
    },
    satuk_bugra_han: {
      id: "satuk_bugra_han",
      title: "Satuk Buğra Han Destanı",
      circle: "Karahanlı Türk-İslam Dairesi",
      summary:
        "Karahanlı hükümdarı Satuk Buğra Han’ın çocukluğundan itibaren İslamiyet’i seçme sürecini ve bu yeni dini Türk boyları arasında yaymak için verdiği olağanüstü mücadeleleri anlatan ilk Türk-İslam destanıdır."
    }
  };

  var CHAPTERS = [
    {
      order: 1,
      roman: "I. YAY",
      title: "I. Bölüm · Başlangıç Yayı",
      subtitle: "5 Ok kazanıldığında I. Yay mühürlenir",
      bowName: "I. Yay · İrade Yayı",
      bowDescription: "İlk beş destan tasvirini kesintisiz çözümleyerek ok atma ve yay germe dirayetini kanıtladınız."
    },
    {
      order: 2,
      roman: "II. YAY",
      title: "II. Bölüm · Dirlik Yayı",
      subtitle: "5 Ok kazanıldığında II. Yay mühürlenir",
      bowName: "II. Yay · Dirlik Yayı",
      bowDescription: "İkinci beşlik destan halkasını aşarak bozkırın töre ve yiğitlik hafızasına ortak oldunuz."
    },
    {
      order: 3,
      roman: "III. YAY",
      title: "III. Bölüm · Alp Yayı",
      subtitle: "5 Ok kazanıldığında III. Yay mühürlenir",
      bowName: "III. Yay · Alp Yayı",
      bowDescription: "Üçüncü bölümü hatasız tamamlayarak alplık ve bilgelik nişanını pekiştirdiniz."
    },
    {
      order: 4,
      roman: "IV. YAY",
      title: "IV. Bölüm · Hakanlık Yayı",
      subtitle: "Son 5 Ok ile 4. Yay mühürlenir ve Sancak kazanılır",
      bowName: "IV. Yay · Hakanlık Yayı",
      bowDescription: "Dördüncü yayı da tamamlayarak Sancak ve devlet kurma hakkının kapısını açtınız."
    }
  ];

  var CHARACTERS = [
    {
      id: "k01_oguz_dogumu",
      epicId: "oguz_kagan",
      name: "Oğuz Kağan (Doğumu)",
      quote:
        "Yine günlerden bir gün Ay Kağan’ın gözü parladı, doğum ağrıları başladı ve bir erkek çocuğu doğurdu. Bu çocuğun yüzü [[gök|Eski Türkçede mavi; göksel kökeni ve ilahi kutu simgeleyen renk]], ağzı ateş gibi kızıl, gözleri ela, saçları ve kaşları kara idi. Perilerden daha güzeldi.",
      attributes: ["Gök (mavi) yüz", "Ateş kızılı ağız", "Ela göz", "Kara saç ve kaş"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 11 (1. paragraf)",
      roleInfo:
        "Annesinin sütünü yalnızca bir kez emip bir daha emmemesi “bağımsız ve güçlü liderlik”i; çiğ et, içecek istemesi “avcılık” ve “savaşçılık”ı; hemen konuşmaya başlaması ve ilk sözünün 'Benim adım Oğuz' olması “liderlik iddiası”nı; ilk öğüdünün saygı ve birlik olması “toplumsal sorumluluk” kavramlarını temsil eder.",
      images: {
        T: "files/01_oguz_kagan/01_oguz_dogumu/k01_dogru.jpg",
        D1: "files/01_oguz_kagan/01_oguz_dogumu/k01_d1.jpg",
        D2: "files/01_oguz_kagan/01_oguz_dogumu/k01_d2.jpg",
        D3: "files/01_oguz_kagan/01_oguz_dogumu/k01_d3.jpg"
      },
      feedback: {
        D1: { type: "COSMIC", text: "Çocuğun yüzü sıradan ten renginde; metindeki 'yüzü gök' (mavi) kozmik niteliği bu çizimde yok." },
        D2: { type: "ANATOMICAL", text: "Saçları ve kaşları sarı; oysa metinde 'saçları ve kaşları kara idi' diye belirtilir." },
        D3: { type: "ANATOMICAL", text: "Ağzı solgun, gözleri ise kapkara; metindeki 'ağzı ateş gibi kızıl' ve 'gözleri ela' tasviri ihlal edilmiş." }
      }
    },
    {
      id: "k02_oguz_yigitlik",
      epicId: "oguz_kagan",
      name: "Oğuz Kağan (Kırkıncı Gün)",
      quote:
        "Kırk gün sonra büyüdü, yürüdü ve oynadı. Ayakları öküz ayağı gibi; beli [[kurt|Bozkır mitolojisinde atiklik, çeviklik ve önderliği simgeleyen ata hayvan]] beli gibi; omuzları samur omuzu gibi; göğsü ayı göğsü gibi idi. Vücudu baştan aşağı tüylü idi. At sürüleri güder, ata biner ve av avlardı.",
      attributes: ["Öküz ayağı", "Kurt beli", "Samur omuzu", "Ayı göğsü", "Tüylü vücut"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 11 (2. paragraf)",
      roleInfo:
        "Tehlikeler karşısında geri adım atmayıp ordusunu ve halkını ileri taşımasıyla “cesaret ve liderlik”i; sadık olana ödül veren, obasını koruyan ve mirasını oğulları arasında paylaştırarak sürekliliği sağlayan bir anlayışla “sadakat, cömertlik, vefa”yı; yetkisini halkın refahı ve adaleti için kullanmasıyla “adalet”i temsil eder.",
      images: {
        T: "files/01_oguz_kagan/02_oguz_yigitlik/k02_dogru.jpg",
        D1: "files/01_oguz_kagan/02_oguz_yigitlik/k02_d1.jpg",
        D2: "files/01_oguz_kagan/02_oguz_yigitlik/k02_d2.jpg",
        D3: "files/01_oguz_kagan/02_oguz_yigitlik/k02_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Beli kalın ve hantal; metindeki çevik 'kurt beli gibi' incelik bu çizimde bozulmuş." },
        D2: { type: "ANATOMICAL", text: "Göğsü ve kolları tüysüz ve zayıf; metindeki 'ayı göğsü' ve 'baştan aşağı tüylü' vurgusu eksik." },
        D3: { type: "EQUIPMENT", text: "Omuzları dar ve kürkten yoksun; metindeki heybetli 'samur omuzu gibi' görünüm verilmemiş." }
      }
    },
    {
      id: "k03_gok_isik_kadin",
      epicId: "oguz_kagan",
      name: "Gök Işıktan Gelen Kadın (İlk Eş)",
      quote:
        "Çok güzel bir kızdı. Başında (alnında) ateşli ve parlak bir beni vardı, [[kutup yıldızı|Göğün direği sayılan, sarsılmaz düzeni ve kutu temsil eden parlak gök cismi]] gibi idi. O kız öyle güzeldi ki, gülse, gök tanrı gülüyor; ağlasa, gök tanrı ağlıyor sanılırdı.",
      attributes: ["Gök ışıktan geliş", "Alında kutup yıldızı gibi parlak ben"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 13–15 (4 ve 1. paragraflar)",
      roleInfo: "Gökten bir ışıkla gelmesi “saflık, aydınlık ve berraklık”ı temsil etmektedir.",
      images: {
        T: "files/01_oguz_kagan/03_gok_isik_kadin/k03_dogru.jpg",
        D1: "files/01_oguz_kagan/03_gok_isik_kadin/k03_d1.jpg",
        D2: "files/01_oguz_kagan/03_gok_isik_kadin/k03_d2.jpg",
        D3: "files/01_oguz_kagan/03_gok_isik_kadin/k03_d3.jpg"
      },
      feedback: {
        D1: { type: "COSMIC", text: "Alnı tamamen boş; metindeki 'kutup yıldızı gibi ateşli ve parlak ben' bu çizimde silinmiş." },
        D2: { type: "COSMIC", text: "Gök ışığı yok, karanlık bir mağara içinde soğuk bakışlı; göksel aydınlık hissi verilmemiş." },
        D3: { type: "ANATOMICAL", text: "Yüzü yaşlı ve kırışık; metindeki gençlik ve olağanüstü güzellik tasvirine uymuyor." }
      }
    },
    {
      id: "k04_agac_kovugu_kiz",
      epicId: "oguz_kagan",
      name: "Oğuz Kağan'ın İkinci Eşi",
      quote:
        "Bu ağacın [[koğuğunda|Kutsal hayat ağacının içindeki oyuk; Yer-Su ruhlarıyla bağı simgeleyen mekân]] bir kız vardı, oturuyordu. Çok güzel bir kızdı. Gözü gökten daha gök idi. Saçı ırmak gibi dalgalı idi. Dişi inci gibi idi.",
      attributes: ["Ağaç koğuğu", "Gökten daha gök göz", "Irmak gibi dalgalı saç", "İnci diş"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 15 (3. paragraf)",
      roleInfo: "Ağaç kovuğundan çıkmış olması ile “köklülük, bereket, çoğalma” kavramlarını temsil eder.",
      images: {
        T: "files/01_oguz_kagan/04_agac_kovugu_kiz/k04_dogru.jpg",
        D1: "files/01_oguz_kagan/04_agac_kovugu_kiz/k04_d1.jpg",
        D2: "files/01_oguz_kagan/04_agac_kovugu_kiz/k04_d2.jpg",
        D3: "files/01_oguz_kagan/04_agac_kovugu_kiz/k04_d3.jpg"
      },
      feedback: {
        D1: { type: "COSMIC", text: "Gözleri koyu kahverengi; metindeki 'gözü gökten daha gök idi' şartı karşılanmamış." },
        D2: { type: "ANATOMICAL", text: "Saçları kulak hizasında kısa ve düz; 'ırmak gibi dalgalı' uzun saç tasviri yok." },
        D3: { type: "EQUIPMENT", text: "Ağaç kovuğu ve orman kaldırılmış; kutsal ağaç mekânı yerine açık çadır önünde duruyor." }
      }
    },
    {
      id: "k05_gergedan_kiyant",
      epicId: "oguz_kagan",
      name: "Ormandaki Gergedan (Kıyant)",
      quote:
        "Bu ormanın içinde büyük bir [[gergedan|Destanda at sürülerini ve halkı kıran, ormanın korku saçan azman canavarı]] vardı. At sürülerini ve halkı yerdi. Büyük ve yaman bir canavardı.",
      attributes: ["Karanlık orman", "Büyük boynuzlu gergedan", "Atları ve halkı yiyen canavar"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 11 (3. paragraf)",
      roleInfo: "Herkese zarar vermesi ile “kötülük, dış tehditler, kaos ve düzensizlik”i temsil eder.",
      images: {
        T: "files/01_oguz_kagan/05_gergedan_kiyant/k05_dogru.jpg",
        D1: "files/01_oguz_kagan/05_gergedan_kiyant/k05_d1.jpg",
        D2: "files/01_oguz_kagan/05_gergedan_kiyant/k05_d2.jpg",
        D3: "files/01_oguz_kagan/05_gergedan_kiyant/k05_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Bu bir bozayı; metinde açıkça belirtilen büyük boynuzlu gergedan değil." },
        D2: { type: "COSMIC", text: "Kanatlı bir ejderha çizilmiş; oysa destanda tasvir edilen yaratık ormandaki gergedandır." },
        D3: { type: "COSMIC", text: "Güneşli çayırda uysalca otluyor; 'atları ve halkı yiyen yaman canavar' dehşeti bu resimde yok." }
      }
    },
    {
      id: "k06_ulug_turuk",
      epicId: "oguz_kagan",
      name: "Uluğ Türük (Ak Sakallı Nazır)",
      quote:
        "Oğuz Kağan’ın yanında ak sakallı, kır saçlı, uzun tecrübeli bir ihtiyar vardı. O, [[anlayışlı|Kağanın yanında duran, düşleri yorumlayıp devlete yön veren bilge danışman]] ve asil bir adamdı.",
      attributes: ["Ak sakal", "Kır saç", "Uzun tecrübeli ihtiyar", "Asil duruş"],
      citation: "W. Bang ve G. R. Rahmeti, Oğuz Kağan Destanı, Burhaneddin Basımevi, İstanbul, 1936, s. 29 (2. paragraf)",
      roleInfo:
        "Oğuz Kağan’a gördüğü rüyayı anlatarak ona yol göstermesi ile “bilgelik, tecrübe, devlet aklı, istişare, yol göstericilik ve sadakat”i temsil etmektedir.",
      images: {
        T: "files/01_oguz_kagan/06_ulug_turuk/k06_dogru.jpg",
        D1: "files/01_oguz_kagan/06_ulug_turuk/k06_d1.jpg",
        D2: "files/01_oguz_kagan/06_ulug_turuk/k06_d2.jpg",
        D3: "files/01_oguz_kagan/06_ulug_turuk/k06_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Sakalsız genç bir savaşçı; metindeki 'uzun tecrübeli ihtiyar' vasfını taşımıyor." },
        D2: { type: "ANATOMICAL", text: "Başı kel ve yüzü tıraşlı; metindeki 'ak sakallı, kır saçlı' görünüm eksik." },
        D3: { type: "COSMIC", text: "Yüz ifadesi öfkeli ve zalim; metindeki 'anlayışlı ve asil' bilge duruşu bozulmuş." }
      }
    },
    {
      id: "k07_alp_er_tunga",
      epicId: "alp_er_tunga",
      name: "Alp Er Tunga",
      quote:
        "Boyu selvi gibi. Göğsü ve kolları arslan gibi idi. Fil kadar güçlü idi. Sırtında [[tunga|Eski Türkçede pars veya leopar soyundan yırtıcı hayvan]] postu vardır.",
      attributes: ["Selvi boy", "Arslan göğüs ve kol", "Fil gücü", "Tunga (leopar) postu"],
      citation: "Firdevsi, Şahnâme (Efrasyab / Alp Er Tunga Bölümleri)",
      roleInfo:
        "Boyunu ve topraklarını dış düşmanlara (İran ordularına) karşı sonuna kadar savunarak liderin halkını korumasıyla “vatanseverlik ve koruyuculuk” kavramlarını temsil eder.",
      images: {
        T: "files/02_alp_er_tunga/07_alp_er_tunga/k07_dogru.jpg",
        D1: "files/02_alp_er_tunga/07_alp_er_tunga/k07_d1.jpg",
        D2: "files/02_alp_er_tunga/07_alp_er_tunga/k07_d2.jpg",
        D3: "files/02_alp_er_tunga/07_alp_er_tunga/k07_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Kısa ve kambur duruşlu; metindeki 'boyu selvi gibi' dik ve uzun endam yok." },
        D2: { type: "EQUIPMENT", text: "Sırtında düz gri kurt postu var; Alp Er Tunga'nın alameti benekli tunga (leopar) postudur." },
        D3: { type: "ANATOMICAL", text: "Göğsü ve kolları cılız; 'arslan gibi göğüs ve kollar' ile 'fil gücü' vurgusu verilmemiş." }
      }
    },
    {
      id: "k10_manas_han",
      epicId: "manas",
      name: "Manas Han",
      quote:
        "Bedeni mermer kadar sert, yüzü aslanınki gibiydi, sesi gürlediğinde dağlar titrerdi. Dört nala giderken, kalkanı güneşe doğru ışıldardı. Gözleri her şeyi eritirdi.",
      attributes: ["Mermer sertliğinde beden", "Aslan yüzü", "Güneşe ışıldayan kalkan", "Eritici gözler"],
      citation: "Abdülkadir İnan – W. Radloff, Manas Destanı Metinleri",
      roleInfo:
        "Dağınık boyları bir araya getirmesiyle “millî birlik ve beraberlik”i; yurdu ve halkı tehdit eden düşmanlara karşı çocukluk yaşlarından itibaren korkusuzca savaşıp yurdunu özgürleştirmek için büyük seferlere çıkması ile “özgürlük tutkusu, vatan sevgisi ve cesaret”i temsil eder.",
      images: {
        T: "files/03_manas/10_manas_han/k10_dogru.jpg",
        D1: "files/03_manas/10_manas_han/k10_d1.jpg",
        D2: "files/03_manas/10_manas_han/k10_d2.jpg",
        D3: "files/03_manas/10_manas_han/k10_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Kalkanı mat, paslı ve kırık tahtadan; 'güneşe doğru ışıldayan kalkan' özelliği bozulmuş." },
        D2: { type: "EQUIPMENT", text: "At üzerinde değil, yerde sabit ayakta duruyor; 'dörtnala giderken' tasvirine uymuyor." },
        D3: { type: "COSMIC", text: "Yüzü yumuşak ve çekingen; metindeki 'aslan yüzü' ve 'her şeyi eriten gözler' yok." }
      }
    },
    {
      id: "k11_kirk_yigit",
      epicId: "manas",
      name: "Kırk Yiğit (Manas'ın Çoroları)",
      quote:
        "Onların elleri demir; yürekleri çeliktir. Düşmanı kılıçları görmeden yıkılırdı. Aslanlar yaylarını gerince [[fırtına|Yayların gerilmesiyle savaş meydanında kopan yıkıcı bozkır rüzgârı]] eserdi. Kaşları kalın, yüzleri öfke dolu idi.",
      attributes: ["Demir eller", "Yay gerince esen fırtına", "Kalın kaşlar", "Öfke dolu yüz"],
      citation: "Abdülkadir İnan – W. Radloff, Manas Destanı Metinleri",
      roleInfo:
        "Liderleri Manas’ı hiçbir koşulda yalnız bırakmamaları; zaferde olduğu kadar yenilgi, kuşatma ve ölüm pahasına da yanında durmaları “vefa ve kardeşlik” değerini gösterir.",
      images: {
        T: "files/03_manas/11_kirk_yigit/k11_dogru.jpg",
        D1: "files/03_manas/11_kirk_yigit/k11_d1.jpg",
        D2: "files/03_manas/11_kirk_yigit/k11_d2.jpg",
        D3: "files/03_manas/11_kirk_yigit/k11_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Kaşları ince ve yüzleri gülümser halde; metindeki 'kaşları kalın, yüzleri öfke dolu' ifadesi çiğnenmiş." },
        D2: { type: "EQUIPMENT", text: "Ellerinde yay yerine tahta çoban değnekleri taşıyorlar." },
        D3: { type: "COSMIC", text: "Yaylar gevşek, hava günlük güneşlik; 'yaylarını gerince fırtına eserdi' gerilimi yok." }
      }
    },
    {
      id: "k12_kanikey",
      epicId: "manas",
      name: "Kanıkey (Manas'ın Hatunu)",
      quote:
        "Güneş gibi parlayan bir gelin, Ay ışığı gibi berrak ve ak bir yüz. Örgüleri yere değiyordu. Savaş atına binince yiğit kesilen, sırtında [[tirkeş|Bozkır savaşçılarının ve alp kadınların sırtına veya beline astığı ok kılıfı (sadak)]] eksik olmayan cengaver idi.",
      attributes: ["Ay ışığı ak yüz", "Yere değen örgüler", "Savaş atı", "Sırtında tirkeş"],
      citation: "Abdülkadir İnan – W. Radloff, Manas Destanı Metinleri",
      roleInfo:
        "Manas’ın ve kırk çoronun öfkesini, aceleciliğini dengeleyen akıl ve tedbiriyle “bilgelik ve sağduyu”yu; sürgün, yoksulluk ve kayıplar karşısında onurunu ve idealini kaybetmeyerek “güçlü kadın arketipi”ni temsil eder.",
      images: {
        T: "files/03_manas/12_kanisey/k12_dogru.jpg",
        D1: "files/03_manas/12_kanisey/k12_d1.jpg",
        D2: "files/03_manas/12_kanisey/k12_d2.jpg",
        D3: "files/03_manas/12_kanisey/k12_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Sırtında ok kılıfı (tirkeş) bulunmuyor; silah ve cengaver donanımı eksik." },
        D2: { type: "ANATOMICAL", text: "Saçları omuz hizasında kısa kesilmiş; metindeki 'örgüleri yere değiyordu' niteliği yok." },
        D3: { type: "EQUIPMENT", text: "Savaş atı üzerinde değil, ev içinde minderlerde ipek dokurken resmedilmiş." }
      }
    },
    {
      id: "k13_bogac_han",
      epicId: "dede_korkut",
      name: "Dirse Han Oğlu Boğaç Han",
      quote:
        "[[Yağız|Eski Türkçede esmer, sağlam ve heybetli yiğit çehresi]] alınlı, uzun saçları, göğsü pek, gözleri kara ve kaşları hilal gibi idi… Omuzu kuşlu cübbe, elbise ver bu oğlana.",
      attributes: ["Yağız alın", "Uzun saçlar", "Pek göğüs", "Hilal kaş", "Omuzu kuşlu cübbe"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "Korku anında geri çekilmek yerine aklını ve beden gücünü kullanıp tehlikeyi bertaraf ederek “alp” tipini; babası Dirse Han’ın kendisine kurduğu tuzağa ve attığı oka rağmen kin gütmemesi, annesiyle birlikte babasını savunması davranışıyla “evlatlık ahlakı ve vefa”yı temsil eder.",
      images: {
        T: "files/04_dede_korkut/13_bogac_han/k13_dogru.jpg",
        D1: "files/04_dede_korkut/13_bogac_han/k13_d1.jpg",
        D2: "files/04_dede_korkut/13_bogac_han/k13_d2.jpg",
        D3: "files/04_dede_korkut/13_bogac_han/k13_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Üzerinde kuş motifi olmayan yırtık keten gömlek var; 'omuzu kuşlu cübbe' detayı eksik." },
        D2: { type: "ANATOMICAL", text: "Başı tamamen kazınmış kel; metindeki 'uzun saçları' tasvirine aykırı." },
        D3: { type: "ANATOMICAL", text: "Göğsü dar ve cılız, kaşları düz çizgi halinde; 'göğsü pek' ve 'hilal kaş' özellikleri bozulmuş." }
      }
    },
    {
      id: "k14_dede_korkut",
      epicId: "dede_korkut",
      name: "Dede Korkut",
      quote:
        "Yanı başında [[kopuz|Oğuz ozanlarının soy soylarken çaldığı, üç telli geleneksel Türk sazı]], elinde asası, yedi yüz yirmi iki melodi bilen kâmil kişi idi.",
      attributes: ["Yanında kopuz", "Elinde asa", "Kâmil ihtiyar"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "Oğuz beylerinin içinden çıkamadığı meselelerde tecrübesi ve öngörüsüyle yol göstermesi “bilgelik”i; kopuzu eşliğinde boy boylayıp soy soylayarak toplumsal hafızayı yaşatması “kültürel hafıza”yı; hikâyelerin sonunda ettiği dualarla “manevi rehberlik”i; krizlerin ortasında sağduyu ile ortaya çıkması “barış ve birleşme”yi temsil eder.",
      images: {
        T: "files/04_dede_korkut/14_dede_korkut/k14_dogru.jpg",
        D1: "files/04_dede_korkut/14_dede_korkut/k14_d1.jpg",
        D2: "files/04_dede_korkut/14_dede_korkut/k14_d2.jpg",
        D3: "files/04_dede_korkut/14_dede_korkut/k14_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Yanındaki kopuz kaldırılmış, yerine ağır savaş kılıcı ve kalkan konulmuş." },
        D2: { type: "ANATOMICAL", text: "Ak sakallı bilge yerine sakalsız genç bir delikanlı çizilmiş." },
        D3: { type: "EQUIPMENT", text: "Elindeki asa kaldırılmış, yerine basılı modern bir kitap verilmiş." }
      }
    },
    {
      id: "k15_tepegoz",
      epicId: "dede_korkut",
      name: "Tepegöz",
      quote:
        "Başında bir göz, göğsü kıl ve tüyden ibaret idi. Bir adam boyunda, kalın bacaklı idi. Vurduğu yerleri otuz iki [[batman|Yaklaşık 250 kiloya denk gelen kadim ağırlık ölçüsü]]lık tokmakla vuran, insanı bir lokmada yutan…",
      attributes: ["Başında tek göz", "Kıl ve tüy göğüs", "Kalın bacaklar", "32 batmanlık tokmak"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "Töreye, merhamete ve ortak ahlaka bağlı olmayan “kaba kuvvet”in simgesidir. Kendi iştahı ve öfkesi dışında hiçbir hakikati tanımaması ile “dar görüşlülük”ü; Aruz Koca’nın çobanının peri kızıyla birleşmesinden doğması “aşırılık ve kontrolsüz içgüdünün zararları”nı temsil eder.",
      images: {
        T: "files/04_dede_korkut/15_tepegoz/k15_dogru.jpg",
        D1: "files/04_dede_korkut/15_tepegoz/k15_d1.jpg",
        D2: "files/04_dede_korkut/15_tepegoz/k15_d2.jpg",
        D3: "files/04_dede_korkut/15_tepegoz/k15_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Yüzünde iki normal göz var; Tepegöz'ün alameti olan başındaki tek göz çizilmemiş." },
        D2: { type: "EQUIPMENT", text: "Elinde 32 batmanlık dev tokmak yerine ufak ince bir hançer tutuyor." },
        D3: { type: "ANATOMICAL", text: "Gövdesi tamamen tüysüz ve pürüzsüz; metindeki 'göğsü kıl ve tüyden ibaret' şartı yok." }
      }
    },
    {
      id: "k16_bamsi_beyrek",
      epicId: "dede_korkut",
      name: "Bamsı Beyrek (Bay Büre Bey Oğlu)",
      quote:
        "Kısa boylu değil, uzun boylu; geniş omuzlu, alnı açık, göğsü kuvvetli idi. Diz çöküp kalkanda ayağının yayı yere değer, [[gürüz|Ağır başlı demir veya çelik savaş topuzu (gürz)]] vurduğu yerde kan çıkaran yiğit.",
      attributes: ["Uzun boy", "Geniş omuz", "Açık alın", "Ağır gürz"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "On altı yıl esaret altında kalmasına, unutulmaya yüz tutmasına ve zorla evlendirilmek istenmesine rağmen nişanlısı Banı Çiçek’e ve obasına olan bağlılığından vazgeçmemesi “sarsılmaz sadakat ve vefa”yı; beşik kertmesi ile evlenmeyi gözetmesi “sözde vefa”yı temsil eder.",
      images: {
        T: "files/04_dede_korkut/16_bamsi_beyrek/k16_dogru.jpg",
        D1: "files/04_dede_korkut/16_bamsi_beyrek/k16_d1.jpg",
        D2: "files/04_dede_korkut/16_bamsi_beyrek/k16_d2.jpg",
        D3: "files/04_dede_korkut/16_bamsi_beyrek/k16_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Yüzü ve alnı kapalı miğferle örtülü; metindeki 'alnı açık' tasviri gizlenmiş." },
        D2: { type: "ANATOMICAL", text: "Kısa boylu ve dar omuzlu; 'uzun boylu, geniş omuzlu' heybeti yok." },
        D3: { type: "EQUIPMENT", text: "Elinde ağır savaş gürzü yerine ince tahta bir kaval tutuyor." }
      }
    },
    {
      id: "k17_dirse_han_hatunu",
      epicId: "dede_korkut",
      name: "Dirse Han'ın Hatunu",
      quote:
        "Evden çıkıp yürüdüğünde selvi boylum, Saç topuğunu sarmaladığında kara saçlım, Kurulu yaya benzer çatma kaşlım, İki badem sığmayan dar ağızlım, Güz elmasına benzer al yanaklım, Kadınım, akıllım, ağırbaşlım.",
      attributes: ["Selvi boy", "Topuğa inen kara saç", "Kurulu yay çatma kaş", "Al yanak"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "Oğlu Boğaç Han’ın avdan dönmediğini fark ettiğinde dağlara düşüp onu dağ çiçeği ve sütüyle iyileştirmesi “hayat veren, koruyan ve iyileştiren ana arketipi”ni; hem kocasını tövbeye yönlendirip hem oğlunun babasını kurtarmasını sağlamasıyla “aile ocağını birleştirme gücü”nü temsil eder.",
      images: {
        T: "files/04_dede_korkut/17_dirse_han_hatunu/k17_dogru.jpg",
        D1: "files/04_dede_korkut/17_dirse_han_hatunu/k17_d1.jpg",
        D2: "files/04_dede_korkut/17_dirse_han_hatunu/k17_d2.jpg",
        D3: "files/04_dede_korkut/17_dirse_han_hatunu/k17_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Saçları çene hizasında kısa ve sarı; 'topuğunu sarmalayan kara saç' yok." },
        D2: { type: "ANATOMICAL", text: "Kaşları silik ve ayrık, yanakları bembeyaz; çatma kaş ve al yanak tasviri bozulmuş." },
        D3: { type: "ANATOMICAL", text: "Kısa ve kambur duruşlu; metindeki 'selvi boylum' zarafeti eksik." }
      }
    },
    {
      id: "k18_salur_kazan",
      epicId: "dede_korkut",
      name: "Salur Kazan",
      quote:
        "Altın başlı [[otağ|Göçebe Türk beylerinin kurduğu süslü büyük başçadır]]ının sahibi, alacalı ipektendir kaftanı, altmış tutam saç örgüsü olan bey.",
      attributes: ["Altın başlı otağ", "Alacalı ipek kaftan", "Altmış tutam saç örgüsü"],
      citation: "Salih Mehmet Arçın (Haz.), Dede Korkut Hikayeleri, Koridor Yayıncılık, İstanbul, 2024",
      roleInfo:
        "Bayındır Han’ın güveyisi ve İç Oğuz’un başkomutanı olarak “Oğuz’un devlet gücünü, liderlik sorumluluğunu, sınanan iradeyi ve alp-bey idealini” temsil eder.",
      images: {
        T: "files/04_dede_korkut/18_salur_kazan/k18_dogru.jpg",
        D1: "files/04_dede_korkut/18_salur_kazan/k18_d1.jpg",
        D2: "files/04_dede_korkut/18_salur_kazan/k18_d2.jpg",
        D3: "files/04_dede_korkut/18_salur_kazan/k18_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Saçları kısa kesilmiş; Salur Kazan'ın alameti olan altmış tutam saç örgüsü yok." },
        D2: { type: "EQUIPMENT", text: "Üzerinde gri yırtık keçe pelerin var; 'alacalı ipektendir kaftanı' tasviri ihlal edilmiş." },
        D3: { type: "EQUIPMENT", text: "Arka planda altın başlı otağ yerine karanlık bir taş zindan bulunuyor." }
      }
    },
    {
      id: "k19_battal_gazi",
      epicId: "battal_gazi",
      name: "Battal Gazi (Seyyid Battal)",
      quote:
        "Bedeni dahi yedi adamın kuvvetini taşır, kolu kalın, göğsü geniş, sanki dağlardan bir parçadır. Yüzü ayın on dördü gibi nur saçan, bakışları ceylanı andıran, sakalı koyu siyah ve gür idi.",
      attributes: ["Dağ gibi geniş göğüs", "Ayın on dördü nur yüz", "Ceylan bakış", "Gür siyah sakal"],
      citation: "Battalname (Battal Gazi Destanı)",
      roleInfo:
        "İslamiyet’in kabulü ve Anadolu’nun fethi sürecinde ortaya çıkan alp-gazi tipinin en güçlü temsilcisidir. Adaleti ve hakkı yaymasıyla “gaza ve cihat ruhu”nu; zekâsı, yabancı dillere hâkimiyeti ve dualarıyla “bilgelik ve keramet”i; esirleri kurtarması ve cömertliğiyle “halkın ve mazlumun koruyuculuğu”nu temsil eder.",
      images: {
        T: "files/05_battal_gazi/19_battal_gazi/k19_dogru.jpg",
        D1: "files/05_battal_gazi/19_battal_gazi/k19_d1.jpg",
        D2: "files/05_battal_gazi/19_battal_gazi/k19_d2.jpg",
        D3: "files/05_battal_gazi/19_battal_gazi/k19_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Yüzü tamamen sakalsız; metinde 'sakalı koyu siyah ve gür idi' diye belirtilir." },
        D2: { type: "ANATOMICAL", text: "Göğsü dar ve kolları ince; 'yedi adam kuvveti ve dağ gibi göğüs' heybeti yok." },
        D3: { type: "COSMIC", text: "Bakışları kan çanağı ve dehşet saçıyor; 'ayın on dördü nur' ve 'ceylan bakışı' bozulmuş." }
      }
    },
    {
      id: "k20_askar",
      epicId: "battal_gazi",
      name: "Aşkar (Battal Gazi'nin Atı)",
      quote:
        "Alnında beyaz [[yaldız|Atın alnından burnuna doğru uzanan parlak beyaz leke (akıtma)]], dört ayağında seğirten beyaz sekileri olan, yeleleri rüzgârda dalgalanan…",
      attributes: ["Alında beyaz yaldız", "Dört ayakta beyaz seki", "Rüzgârda dalgalanan yele"],
      citation: "Battalname (Battal Gazi Destanı)",
      roleInfo:
        "Aşkar, Battal Gazi’yi savaş meydanlarında, kuşatmalarda ve ölümcül tehlikelerde asla terk etmeyen, ona can yoldaşlığı yapan sadık dosttur. Bu yönüyle “sarsılmaz sadakat ve yoldaşlık”ı temsil eder.",
      images: {
        T: "files/05_battal_gazi/20_saltuk/k20_dogru.jpg",
        D1: "files/05_battal_gazi/20_saltuk/k20_d1.jpg",
        D2: "files/05_battal_gazi/20_saltuk/k20_d2.jpg",
        D3: "files/05_battal_gazi/20_saltuk/k20_d3.jpg"
      },
      feedback: {
        D1: { type: "ANATOMICAL", text: "Dört ayağı da simsiyah/koyu kahve; metindeki 'dört ayağında beyaz sekiler' yok." },
        D2: { type: "ANATOMICAL", text: "Alnındaki beyaz yaldız işareti silinmiş." },
        D3: { type: "ANATOMICAL", text: "Yelesi kısa kırpılmış ve hareketsiz; rüzgârda dalgalanan uzun yele tasvirine uymuyor." }
      }
    },
    {
      id: "k21_abdurrahman_gazi",
      epicId: "battal_gazi",
      name: "Abdurrahman Gazi (Battal Gazi'nin Amcası)",
      quote:
        "Yaşı kemale ermiş, ak sakalı göğsünü örtmüş, yüzü adalet ve hikmet ile dolu idi. Vücudu çelikten zırhı andıran, kuşağında iki altın işlemeli hançer taşıyan, heybetli bey idi.",
      attributes: ["Göğsü örten ak sakal", "Adalet ve hikmet", "Çelik zırh", "İki altın hançer"],
      citation: "Battalname (Battal Gazi Destanı)",
      roleInfo:
        "Genç ve gözü pek Battal’ın atılganlığına karşılık, yılların savaş ve yönetim tecrübesini taşıyan bilge aksakallı serdar rolündedir; “devlet tecrübesini ve sağduyuyu” temsil eder. Şehit düşen babası Hüseyin Gazi’nin ardından Battal’a sahip çıkması, onu koruması ve yetiştirmesi ile “vefa ve kardeşlik hukuku”nu temsil eder.",
      images: {
        T: "files/05_battal_gazi/21_meliksah/k21_dogru.jpg",
        D1: "files/05_battal_gazi/21_meliksah/k21_d1.jpg",
        D2: "files/05_battal_gazi/21_meliksah/k21_d2.jpg",
        D3: "files/05_battal_gazi/21_meliksah/k21_d3.jpg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Kuşağındaki iki altın işlemeli hançer kaldırılmış; kuşak boş duruyor." },
        D2: { type: "ANATOMICAL", text: "Göğsünü örten ak sakal yerine kısa siyah bir keçi sakalı çizilmiş." },
        D3: { type: "EQUIPMENT", text: "Çelik zırhı kaldırılmış, üzerinde sade keten sivil kıyafet var." }
      }
    },
    {
      id: "k22_satuk_bugra_han",
      epicId: "satuk_bugra_han",
      name: "Satuk Buğra Han",
      quote:
        "Kaşgar surları ve çiçeklenen bahar dalları önünde duran Karahanlı hakanı; başında kürklü Türk [[börk|Orta Asya Türk hükümdar ve alplerinin giydiği kürklü geleneksel başlık]]ü, üzerinde koyu lacivert kürklü kaftanı, belinde işlemeli kahverengi deri kemeri ile kılıcı ve arkasında tuğlu ordusu ile cenge hazırdı.",
      attributes: ["Koyu lacivert kürklü kaftan", "İşlemeli kahverengi deri kemer", "Arkasında tuğlu ordu", "Kürklü börk"],
      citation: "Tezkire-i Satuk Buğra Han (Necati Demir, Ötüken Neşriyat, 2017) temel alınarak görsel rekonstrüksiyon için düzenlenmiştir",
      roleInfo:
        "İslamiyet'i seçerek 'Abdülkerim' adını almış, Türk boylarının İslam medeniyeti dairesine girmesine öncülük etmiştir; bu yönüyle “kültürel ve dini dönüşüm”ü temsil eder. İslamiyet'i kabul etmesine rağmen Türk devlet geleneğini, dilini ve kültürünü korumuş; bu iki unsurun uyum içinde birleşmesini sağlamasıyla “Türk-İslam sentezi”ni temsil eder.",
      images: {
        T: "files/06_satuk_bugra_han/22_satuk_bugra_han/k22_dogru.jpeg",
        D1: "files/06_satuk_bugra_han/22_satuk_bugra_han/k22_d1.jpeg",
        D2: "files/06_satuk_bugra_han/22_satuk_bugra_han/k22_d2.jpeg",
        D3: "files/06_satuk_bugra_han/22_satuk_bugra_han/k22_d3.jpeg"
      },
      feedback: {
        D1: { type: "EQUIPMENT", text: "Üzerindeki kürklü kaftan koyu lacivert yerine yeşil renkte tasvir edilmiş." },
        D2: { type: "EQUIPMENT", text: "Belindeki işlemeli kahverengi deri kemer yerine beyaz bez kuşak sarılmış." },
        D3: { type: "EQUIPMENT", text: "Arkasındaki silahlı yiğitler ve tuğlu ordu tamamen kaldırılmış." }
      }
    }
  ];

  global.DESTAN_CORPUS = {
    DISTRACTOR_LABELS: DISTRACTOR_LABELS,
    EPICS: EPICS,
    CHAPTERS: CHAPTERS,
    CHARACTERS: CHARACTERS
  };
})(window);