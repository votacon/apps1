// Lista de países usada pelos apps Bandeiras e Capitais.
// Uma linha por país: código ISO de 2 letras | nome | capital (observação opcional entre parênteses).
// O código é também o nome da imagem em bandeiras/img/ (pacote flag-icons 7.5.0, licença MIT em img/LICENSE).
window.PAISES = (() => {
  const DADOS = {
    "África": `
      dz|Argélia|Argel
      ao|Angola|Luanda
      bj|Benin|Porto-Novo
      bw|Botsuana|Gaborone
      bf|Burkina Faso|Uagadugu
      bi|Burundi|Gitega
      cv|Cabo Verde|Praia
      cm|Camarões|Iaundé
      td|Chade|N'Djamena
      km|Comores|Moroni
      cg|Congo|Brazzaville
      cd|República Democrática do Congo|Kinshasa
      ci|Costa do Marfim|Yamoussoukro (Abidjan é a maior cidade)
      dj|Djibuti|Djibuti
      eg|Egito|Cairo
      er|Eritreia|Asmara
      sz|Essuatíni|Mbabane
      et|Etiópia|Adis Abeba
      ga|Gabão|Libreville
      gm|Gâmbia|Banjul
      gh|Gana|Acra
      gn|Guiné|Conacri
      gw|Guiné-Bissau|Bissau
      gq|Guiné Equatorial|Malabo
      ls|Lesoto|Maseru
      lr|Libéria|Monróvia
      ly|Líbia|Trípoli
      mg|Madagascar|Antananarivo
      mw|Malawi|Lilongwe
      ml|Mali|Bamako
      mr|Mauritânia|Nouakchott
      mu|Maurício|Port Louis
      ma|Marrocos|Rabat
      mz|Moçambique|Maputo
      na|Namíbia|Windhoek
      ne|Níger|Niamey
      ng|Nigéria|Abuja (Lagos é a maior cidade)
      ke|Quênia|Nairóbi
      cf|República Centro-Africana|Bangui
      rw|Ruanda|Kigali
      st|São Tomé e Príncipe|São Tomé
      sn|Senegal|Dacar
      sl|Serra Leoa|Freetown
      sc|Seicheles|Victoria
      so|Somália|Mogadíscio
      za|África do Sul|Pretória (o país tem três capitais: Pretória, Cidade do Cabo e Bloemfontein)
      ss|Sudão do Sul|Juba
      sd|Sudão|Cartum
      tz|Tanzânia|Dodoma (Dar es Salaam é a maior cidade)
      tg|Togo|Lomé
      tn|Tunísia|Túnis
      ug|Uganda|Kampala
      zm|Zâmbia|Lusaka
      zw|Zimbábue|Harare`,
    "América": `
      ag|Antígua e Barbuda|Saint John's
      ar|Argentina|Buenos Aires
      bs|Bahamas|Nassau
      bb|Barbados|Bridgetown
      bz|Belize|Belmopã
      bo|Bolívia|Sucre (La Paz é a sede do governo)
      br|Brasil|Brasília
      ca|Canadá|Ottawa
      cl|Chile|Santiago
      co|Colômbia|Bogotá
      cr|Costa Rica|San José
      cu|Cuba|Havana
      dm|Dominica|Roseau
      ec|Equador|Quito
      sv|El Salvador|San Salvador
      us|Estados Unidos|Washington
      gd|Granada|Saint George's
      gt|Guatemala|Cidade da Guatemala
      gy|Guiana|Georgetown
      ht|Haiti|Porto Príncipe
      hn|Honduras|Tegucigalpa
      jm|Jamaica|Kingston
      mx|México|Cidade do México
      ni|Nicarágua|Manágua
      pa|Panamá|Cidade do Panamá
      py|Paraguai|Assunção
      pe|Peru|Lima
      do|República Dominicana|Santo Domingo
      kn|São Cristóvão e Névis|Basseterre
      lc|Santa Lúcia|Castries
      vc|São Vicente e Granadinas|Kingstown
      sr|Suriname|Paramaribo
      tt|Trinidad e Tobago|Port of Spain
      uy|Uruguai|Montevidéu
      ve|Venezuela|Caracas`,
    "Europa": `
      al|Albânia|Tirana
      de|Alemanha|Berlim
      ad|Andorra|Andorra-a-Velha
      at|Áustria|Viena
      be|Bélgica|Bruxelas
      by|Bielorrússia|Minsk
      ba|Bósnia e Herzegovina|Sarajevo
      bg|Bulgária|Sófia
      cy|Chipre|Nicósia
      hr|Croácia|Zagreb
      dk|Dinamarca|Copenhague
      sk|Eslováquia|Bratislava
      si|Eslovênia|Liubliana
      es|Espanha|Madri
      ee|Estônia|Tallinn
      fi|Finlândia|Helsinque
      fr|França|Paris
      gr|Grécia|Atenas
      hu|Hungria|Budapeste
      ie|Irlanda|Dublin
      is|Islândia|Reykjavík
      it|Itália|Roma
      lv|Letônia|Riga
      li|Liechtenstein|Vaduz
      lt|Lituânia|Vilnius
      lu|Luxemburgo|Luxemburgo
      mk|Macedônia do Norte|Escópia
      mt|Malta|Valletta
      md|Moldávia|Chisinau
      mc|Mônaco|Mônaco
      me|Montenegro|Podgorica
      no|Noruega|Oslo
      nl|Países Baixos|Amsterdã (o governo fica em Haia)
      pl|Polônia|Varsóvia
      pt|Portugal|Lisboa
      gb|Reino Unido|Londres
      cz|Tchéquia|Praga
      ro|Romênia|Bucareste
      ru|Rússia|Moscou
      sm|San Marino|San Marino
      rs|Sérvia|Belgrado
      se|Suécia|Estocolmo
      ch|Suíça|Berna
      ua|Ucrânia|Kiev
      va|Vaticano|Cidade do Vaticano`,
    "Ásia": `
      af|Afeganistão|Cabul
      sa|Arábia Saudita|Riad
      am|Armênia|Erevan
      az|Azerbaijão|Baku
      bh|Bahrein|Manama
      bd|Bangladesh|Daca
      bn|Brunei|Bandar Seri Begawan
      bt|Butão|Thimphu
      kh|Camboja|Phnom Penh
      kz|Cazaquistão|Astana
      qa|Catar|Doha
      cn|China|Pequim
      kp|Coreia do Norte|Pyongyang
      kr|Coreia do Sul|Seul
      ae|Emirados Árabes Unidos|Abu Dhabi
      ph|Filipinas|Manila
      ge|Geórgia|Tbilisi
      ye|Iêmen|Saná
      in|Índia|Nova Délhi
      id|Indonésia|Jacarta
      ir|Irã|Teerã
      iq|Iraque|Bagdá
      il|Israel|Jerusalém (a maioria dos países mantém embaixada em Tel Aviv)
      jp|Japão|Tóquio
      jo|Jordânia|Amã
      kw|Kuwait|Cidade do Kuwait
      la|Laos|Vientiane
      lb|Líbano|Beirute
      my|Malásia|Kuala Lumpur
      mv|Maldivas|Malé
      mm|Mianmar|Naypyidaw
      mn|Mongólia|Ulan Bator
      np|Nepal|Katmandu
      om|Omã|Mascate
      pk|Paquistão|Islamabad
      ps|Palestina|Ramala (sede do governo palestino)
      kg|Quirguistão|Bishkek
      sg|Singapura|Singapura
      sy|Síria|Damasco
      lk|Sri Lanka|Sri Jayawardenepura Kotte (Colombo é a maior cidade)
      tj|Tajiquistão|Duchambe
      th|Tailândia|Bangkok
      tl|Timor-Leste|Díli
      tm|Turcomenistão|Asgabate
      tr|Turquia|Ancara
      uz|Uzbequistão|Tashkent
      vn|Vietnã|Hanói`,
    "Oceania": `
      au|Austrália|Camberra
      fj|Fiji|Suva
      mh|Ilhas Marshall|Majuro
      sb|Ilhas Salomão|Honiara
      ki|Kiribati|Tarawa do Sul
      fm|Micronésia|Palikir
      nr|Nauru|Yaren (não há capital oficial)
      nz|Nova Zelândia|Wellington
      pw|Palau|Ngerulmud
      pg|Papua-Nova Guiné|Port Moresby
      ws|Samoa|Apia
      to|Tonga|Nukualofa
      tv|Tuvalu|Funafuti
      vu|Vanuatu|Port Vila`,
  };
  const lista = [];
  for (const [continente, texto] of Object.entries(DADOS)) {
    for (const linha of texto.trim().split("\n")) {
      const [codigo, nome, cap] = linha.trim().split("|");
      const m = cap.match(/^(.*?)(?: \((.*)\))?$/);
      lista.push({ codigo, nome, continente, capital: m[1], nota: m[2] || "" });
    }
  }
  return lista;
})();
