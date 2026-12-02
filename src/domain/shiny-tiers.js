(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PokeGridShinyTiers = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Dados oficiais Idle World (pokepedia/systems/shiny) — port do Pokemon-AI/data/shiny_tiers.json
  const BY_NAME = {"abra":"A","kadabra":"A","alakazam":"A","electabuzz":"A","magmar":"A","magikarp":"A","gyarados":"A","snorlax":"A","elekid":"A","magby":"A","growlithe":"B","arcanine":"B","gastly":"B","haunter":"B","gengar":"B","tauros":"B","dratini":"B","dragonair":"B","larvitar":"B","pupitar":"B","manectric":"B","bulbasaur":"C","ivysaur":"C","venusaur":"C","charmander":"C","charmeleon":"C","charizard":"C","squirtle":"C","wartortle":"C","blastoise":"C","pidgey":"C","pidgeotto":"C","pidgeot":"C","raichu":"C","ninetales":"C","zubat":"C","venonat":"C","venomoth":"C","psyduck":"C","golduck":"C","poliwag":"C","poliwhirl":"C","poliwrath":"C","machop":"C","machoke":"C","machamp":"C","bellsprout":"C","weepinbell":"C","tentacool":"C","tentacruel":"C","magnemite":"C","magneton":"C","farfetchd":"C","dewgong":"C","grimer":"C","muk":"C","onix":"C","exeggcute":"C","exeggutor":"C","cubone":"C","marowak":"C","rhyhorn":"C","rhydon":"C","tangela":"C","horsea":"C","seadra":"C","mr. mime":"C","scyther":"C","jynx":"C","pinsir":"C","lapras":"C","vaporeon":"C","jolteon":"C","flareon":"C","chikorita":"C","bayleef":"C","meganium":"C","cyndaquil":"C","quilava":"C","typhlosion":"C","totodile":"C","croconaw":"C","feraligatr":"C","hoothoot":"C","noctowl":"C","crobat":"C","lanturn":"C","togepi":"C","natu":"C","xatu":"C","mareep":"C","ampharos":"C","politoed":"C","jumpluff":"C","quagsire":"C","espeon":"C","umbreon":"C","forretress":"C","steelix":"C","scizor":"C","ursaring":"C","swinub":"C","piloswine":"C","delibird":"C","mantine":"C","skarmory":"C","houndour":"C","houndoom":"C","kingdra":"C","miltank":"C","treecko":"C","torchic":"C","combusken":"C","blaziken":"C","mudkip":"C","marshtomp":"C","swampert":"C","swellow":"C","ralts":"C","kirlia":"C","gardevoir":"C","mawile":"C","aron":"C","lairon":"C","aggron":"C","torkoal":"C","grumpig":"C","riolu":"C","lucario":"C","togekiss":"C","gliscor":"C","butterfree":"D","weedle":"D","kakuna":"D","beedrill":"D","spearow":"D","fearow":"D","arbok":"D","sandslash":"D","nidoqueen":"D","nidoking":"D","clefable":"D","wigglytuff":"D","oddish":"D","gloom":"D","vileplume":"D","mankey":"D","primeape":"D","geodude":"D","graveler":"D","golem":"D","rapidash":"D","slowpoke":"D","slowbro":"D","doduo":"D","dodrio":"D","shellder":"D","cloyster":"D","hypno":"D","krabby":"D","kingler":"D","voltorb":"D","electrode":"D","hitmonlee":"D","hitmonchan":"D","koffing":"D","weezing":"D","goldeen":"D","starmie":"D","ditto":"D","eevee":"D","girafarig":"D","pineco":"D","granbull":"D","qwilfish":"D","shuckle":"D","slugma":"D","magcargo":"D","phanpy":"D","donphan":"D","stantler":"D","tyrogue":"D","rattata":"E","raticate":"E","paras":"E","parasect":"E","dugtrio":"E","meowth":"E","ariados":"E","corsola":"E"};
  const BY_DEX = {"63":"A","64":"A","65":"A","125":"A","126":"A","129":"A","130":"A","143":"A","239":"A","240":"A","58":"B","59":"B","92":"B","93":"B","94":"B","128":"B","147":"B","148":"B","246":"B","247":"B","310":"B","1":"C","2":"C","3":"C","4":"C","5":"C","6":"C","7":"C","8":"C","9":"C","16":"C","17":"C","18":"C","26":"C","38":"C","41":"C","48":"C","49":"C","54":"C","55":"C","60":"C","61":"C","62":"C","66":"C","67":"C","68":"C","69":"C","70":"C","72":"C","73":"C","81":"C","82":"C","83":"C","87":"C","88":"C","89":"C","95":"C","102":"C","103":"C","104":"C","105":"C","111":"C","112":"C","114":"C","116":"C","117":"C","122":"C","123":"C","124":"C","127":"C","131":"C","134":"C","135":"C","136":"C","152":"C","153":"C","154":"C","155":"C","156":"C","157":"C","158":"C","159":"C","160":"C","163":"C","164":"C","169":"C","171":"C","175":"C","177":"C","178":"C","179":"C","181":"C","186":"C","189":"C","195":"C","196":"C","197":"C","205":"C","208":"C","212":"C","217":"C","220":"C","221":"C","225":"C","226":"C","227":"C","228":"C","229":"C","230":"C","241":"C","252":"C","255":"C","256":"C","257":"C","258":"C","259":"C","260":"C","277":"C","280":"C","281":"C","282":"C","303":"C","304":"C","305":"C","306":"C","324":"C","326":"C","447":"C","448":"C","468":"C","472":"C","12":"D","13":"D","14":"D","15":"D","21":"D","22":"D","24":"D","28":"D","31":"D","34":"D","36":"D","40":"D","43":"D","44":"D","45":"D","56":"D","57":"D","74":"D","75":"D","76":"D","78":"D","79":"D","80":"D","84":"D","85":"D","90":"D","91":"D","97":"D","98":"D","99":"D","100":"D","101":"D","106":"D","107":"D","109":"D","110":"D","118":"D","121":"D","132":"D","133":"D","203":"D","204":"D","210":"D","211":"D","213":"D","218":"D","219":"D","231":"D","232":"D","234":"D","236":"D","19":"E","20":"E","46":"E","47":"E","51":"E","52":"E","168":"E","222":"E"};

  function getShinyTier(species, dex) {
    if (dex != null && dex !== "") {
      const t = BY_DEX[String(dex)] || BY_DEX[String(Number(dex))];
      if (t) return t;
    }
    if (species) {
      const t = BY_NAME[String(species).trim().toLowerCase()];
      if (t) return t;
    }
    return null;
  }

  function tierKeyFromLetter(letter) {
    const L = String(letter || "E").toUpperCase();
    if ("EDCBAS".indexOf(L) >= 0) return "shiny_" + L;
    return "shiny_E";
  }

  function suggestBreedTier(startQ, isShiny, species, dex) {
    if (isShiny) {
      const letter = getShinyTier(species, dex);
      return tierKeyFromLetter(letter || "E");
    }
    if (+startQ > 1.95 + 1e-9) return "common_phero";
    return "common_free";
  }

  return {
    BY_NAME,
    BY_DEX,
    getShinyTier,
    tierKeyFromLetter,
    suggestBreedTier
  };
});
