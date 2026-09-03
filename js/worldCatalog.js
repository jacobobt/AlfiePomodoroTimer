(function createWorldCatalog() {
  // Una era define un tramo de tiempo y el tipo de escenario que veremos.
  // Los limites se expresan en minutos para usar la misma unidad que las sesiones.
  const ERAS = [
    {
      id: 0,
      name: "El Refugio",
      shortName: "Refugio",
      location: "El rincón",
      tagline: "Todo gran mundo empieza con un lugar seguro.",
      start: 0,
      end: 300,
    },
    {
      id: 1,
      name: "El Campamento",
      shortName: "Campamento",
      location: "El patio",
      tagline: "El primer asentamiento de Alfie cobra vida.",
      start: 300,
      end: 1200,
    },
    {
      id: 2,
      name: "La Aldea",
      shortName: "Aldea",
      location: "El jardín",
      tagline: "Caminos, cultivos y vecinos construyen comunidad.",
      start: 1200,
      end: 3000,
    },
    {
      id: 3,
      name: "La Villa",
      shortName: "Villa",
      location: "La casa",
      tagline: "La madera deja paso a piedra, talleres y comercio.",
      start: 3000,
      end: 6000,
    },
    {
      id: 4,
      name: "La Fortaleza",
      shortName: "Fortaleza",
      location: "La finca",
      tagline: "Murallas y torres protegen todo lo construido.",
      start: 6000,
      end: 12000,
    },
    {
      id: 5,
      name: "Los Navegantes",
      shortName: "Navegantes",
      location: "La costa",
      tagline: "El puerto abre rutas hacia territorios lejanos.",
      start: 12000,
      end: 21000,
    },
    {
      id: 6,
      name: "La Industria",
      shortName: "Industria",
      location: "Alfie City",
      tagline: "Trenes, fábricas y energía aceleran la ciudad.",
      start: 21000,
      end: 36000,
    },
    {
      id: 7,
      name: "El Imperio",
      shortName: "Imperio",
      location: "El reino de Alfie",
      tagline: "Monumentos y grandes avenidas celebran el progreso.",
      start: 36000,
      end: 60000,
    },
    {
      id: 8,
      name: "La Era Estelar",
      shortName: "Estelar",
      location: "El universo de Alfie",
      tagline: "La civilización de Alfie ya no tiene fronteras.",
      start: 60000,
      end: Infinity,
    },
  ];

  // progression-v1: los identificadores y tiempos publicados deben permanecer estables.
  const MILESTONES = [
    { id: "first-ball", minutes: 25, era: 0, name: "Primera pelota" },
    { id: "first-snack", minutes: 50, era: 0, name: "Primer snack" },
    { id: "second-ball", minutes: 75, era: 0, name: "Segunda pelota" },
    { id: "toy-bone", minutes: 100, era: 0, name: "Hueso de juguete" },
    { id: "better-bowl", minutes: 125, era: 0, name: "Cuenco con comida" },
    { id: "chicken", minutes: 150, era: 0, name: "Primer pollo" },
    { id: "rubber-duck", minutes: 175, era: 0, name: "Pato de goma" },
    { id: "better-blanket", minutes: 200, era: 0, name: "Manta más cómoda" },
    { id: "small-bed", minutes: 225, era: 0, name: "Cama pequeña" },
    { id: "toy-basket", minutes: 250, era: 0, name: "Cesta de juguetes" },
    { id: "warm-lamp", minutes: 275, era: 0, name: "Lámpara cálida" },
    { id: "patio-door", minutes: 300, era: 0, name: "Salida al patio" },

    { id: "first-lawn", minutes: 360, era: 1, name: "Primer césped" },
    { id: "patio-flowers", minutes: 450, era: 1, name: "Flores del patio" },
    { id: "plastic-pool", minutes: 540, era: 1, name: "Piscina de plástico" },
    { id: "garden-hose", minutes: 660, era: 1, name: "Manguera" },
    { id: "butterflies", minutes: 780, era: 1, name: "Mariposas" },
    { id: "shade-awning", minutes: 900, era: 1, name: "Zona de sombra" },
    { id: "small-hammock", minutes: 1050, era: 1, name: "Hamaca pequeña" },
    { id: "garden-gate", minutes: 1200, era: 1, name: "Puerta al jardín" },

    { id: "first-tree", minutes: 1380, era: 2, name: "Primer árbol" },
    { id: "garden-bench", minutes: 1560, era: 2, name: "Banco del jardín" },
    { id: "small-fountain", minutes: 1800, era: 2, name: "Fuente" },
    { id: "vegetable-patch", minutes: 2040, era: 2, name: "Huerto de tomates" },
    { id: "duck-pond", minutes: 2280, era: 2, name: "Estanque" },
    { id: "real-duck", minutes: 2520, era: 2, name: "Primer pato real" },
    { id: "alfie-kennel", minutes: 2760, era: 2, name: "Caseta de Alfie" },
    { id: "house-foundations", minutes: 3000, era: 2, name: "Cimientos de la casa" },

    { id: "house-walls", minutes: 3360, era: 3, name: "Paredes de la casa" },
    { id: "house-roof", minutes: 3780, era: 3, name: "Tejado" },
    { id: "house-windows", minutes: 4200, era: 3, name: "Ventanas" },
    { id: "house-chimney", minutes: 4680, era: 3, name: "Chimenea" },
    { id: "house-terrace", minutes: 5160, era: 3, name: "Terraza" },
    { id: "interior-lights", minutes: 5580, era: 3, name: "Luces interiores" },
    { id: "estate-path", minutes: 6000, era: 3, name: "Camino hacia la finca" },

    { id: "estate-land", minutes: 6900, era: 4, name: "Terreno de la finca" },
    { id: "estate-lamps", minutes: 7800, era: 4, name: "Farolas" },
    { id: "large-pool", minutes: 8700, era: 4, name: "Piscina grande" },
    { id: "greenhouse", minutes: 9600, era: 4, name: "Invernadero" },
    { id: "guest-kennel", minutes: 10500, era: 4, name: "Casa para invitados" },
    { id: "convertible", minutes: 11400, era: 4, name: "Descapotable de Alfie" },
    { id: "coast-reveal", minutes: 12000, era: 4, name: "El mar aparece" },

    { id: "private-beach", minutes: 13200, era: 5, name: "Playa privada" },
    { id: "palm-trees", minutes: 14400, era: 5, name: "Palmeras" },
    { id: "wooden-dock", minutes: 15600, era: 5, name: "Muelle" },
    { id: "small-boat", minutes: 17100, era: 5, name: "Primer barco" },
    { id: "snack-bar", minutes: 18600, era: 5, name: "Restaurante de snacks" },
    { id: "alfie-yacht", minutes: 20100, era: 5, name: "El yate de Alfie" },
    { id: "city-gates", minutes: 21000, era: 5, name: "Puertas de Alfie City" },

    { id: "city-square", minutes: 22800, era: 6, name: "Plaza central" },
    { id: "city-park", minutes: 24600, era: 6, name: "Parque urbano" },
    { id: "city-shops", minutes: 26700, era: 6, name: "Tiendas" },
    { id: "city-train", minutes: 28800, era: 6, name: "Tren de Alfie" },
    { id: "city-theatre", minutes: 31200, era: 6, name: "Teatro" },
    { id: "heroic-statue", minutes: 33600, era: 6, name: "Estatua heroica de Alfie" },
    { id: "palace-foundations", minutes: 36000, era: 6, name: "Cimientos del palacio" },

    { id: "alfie-palace", minutes: 39000, era: 7, name: "Palacio de Alfie" },
    { id: "grand-avenue", minutes: 42000, era: 7, name: "Gran avenida" },
    { id: "monumental-fountain", minutes: 45000, era: 7, name: "Fuente monumental" },
    { id: "cathedral-facade", minutes: 48600, era: 7, name: "Fachada de la catedral" },
    { id: "cathedral-window", minutes: 52200, era: 7, name: "Rosetón" },
    { id: "cathedral-towers", minutes: 55800, era: 7, name: "Torres y campanas" },
    { id: "launch-pad", minutes: 60000, era: 7, name: "Centro espacial" },

    { id: "alfie-rocket", minutes: 63000, era: 8, name: "Cohete de Alfie" },
    { id: "alfie-moon", minutes: 67500, era: 8, name: "Alfie llega a la Luna" },
    { id: "lunar-base", minutes: 72000, era: 8, name: "Base lunar" },
    { id: "space-station", minutes: 78000, era: 8, name: "Estación espacial" },
    { id: "alfie-planet", minutes: 87000, era: 8, name: "Planeta de Alfie" },
    { id: "alfie-constellation", minutes: 96000, era: 8, name: "Constelación de Alfie" },
  ];

  function getEra(totalMinutes) {
    return [...ERAS].reverse().find((era) => totalMinutes >= era.start) || ERAS[0];
  }

  function getEraMilestones(eraId) {
    return MILESTONES.filter((milestone) => milestone.era === eraId);
  }

  function getNextMilestone(totalMinutes) {
    const catalogMilestone = MILESTONES.find((milestone) => totalMinutes < milestone.minutes);
    if (catalogMilestone) return catalogMilestone;

    // Después del catálogo, cada nuevo Pomodoro añade otra estrella al universo.
    return {
      id: "infinite-star",
      minutes: (Math.floor(totalMinutes / 25) + 1) * 25,
      era: 8,
      name: "Nueva estrella",
      repeatable: true,
    };
  }

  window.AlfieWorldCatalog = {
    ERAS,
    MILESTONES,
    getEra,
    getEraMilestones,
    getNextMilestone,
  };
})();
