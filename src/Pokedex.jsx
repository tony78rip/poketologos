
import { useState } from "react";
import { usePokedex } from "./PokedexContext.jsx";
import "./Pokedex.css";

// =====================================
// 1. CONFIGURATION DES GÉNÉRATIONS
// =====================================

const generations = {
    "Kanto": "generation-i",
    "Johto": "generation-ii",
    "Hoenn": "generation-iii",
    "Sinnoh": "generation-iv",
    "Unys": "generation-v",
    "Kalos": "generation-vi",
    "Alola": "generation-vii",
    "Galar": "generation-viii",
    "Hisui": "generation-viii",
    "Paldea": "generation-ix"
};


// =====================================
// 2. COMPOSANT POKEDEX
// =====================================

function Pokedex() {

    // =====================================
    // 3. RÉCUPÉRATION DES DONNÉES
    // =====================================

    const {
        pokemon,
        loading,

        collected,
        toggleCollected,

        collectedShiny,
        toggleShinyCollected

    } = usePokedex();


    // =====================================
    // 4. ÉTATS LOCAUX
    // =====================================

    const [search, setSearch] = useState("");
    const [selectedRegion, setSelectedRegion] = useState("Toutes");

    const [isShinyMode, setIsShinyMode] = useState(false);


    // Collection actuellement affichée
    const currentCollection = isShinyMode
        ? collectedShiny
        : collected;


    // Fonction d'ajout ou de retrait
    const toggleCurrentCollection = isShinyMode
        ? toggleShinyCollected
        : toggleCollected;


    // =====================================
    // 5. NORMALISATION DE LA RECHERCHE
    // =====================================

    function normalizeText(text) {

        return text
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    }


    // =====================================
    // 6. FILTRAGE ET RECHERCHE
    // =====================================

    const query = normalizeText(
        search.trim().replace(/^#/, "")
    );

    const filteredPokemon = pokemon

        .map((poke) => {

            const name = normalizeText(poke.name);
            const id = String(poke.id);
            const formattedId = id.padStart(3, "0");

            let score = Infinity;

            if (query === "") {
                score = 0;
            }

            else if (!/^\d+$/.test(query)) {

                if (name === query) {
                    score = 0;
                }
                else if (name.startsWith(query)) {
                    score = 1;
                }
                else if (name.includes(query)) {
                    score = 2;
                }

            }

            else {

                const numericQuery = String(Number(query));

                if (id === numericQuery) {
                    score = 0;
                }
                else if (formattedId.startsWith(query)) {
                    score = 1;
                }
                else if (id.includes(numericQuery)) {
                    score = 2;
                }

            }

            return {
                ...poke,
                searchScore: score
            };

        })

        // Recherche
        .filter((poke) => poke.searchScore !== Infinity)

        // Génération
        .filter((poke) => {

            if (selectedRegion === "Toutes") {
                return true;
            }

            return poke.generation === generations[selectedRegion];

        })

        // Classement
        .sort((a, b) => a.searchScore - b.searchScore);


    // =====================================
    // 7. AFFICHAGE JSX
    // =====================================

    return (

        <main className={`pokedex-container ${isShinyMode ? "shiny-mode" : ""}`}>

            <h1 className="pokedex-title">
                Mon Pokédex
            </h1>


            {/* SWITCH NORMAL / SHINY */}

            <div className="mode-switch-container">

                <span className={!isShinyMode ? "active-mode" : ""}>
                    Normal
                </span>

                <button
                    type="button"
                    className={`mode-switch ${isShinyMode ? "shiny-active" : ""}`}
                    onClick={() => setIsShinyMode((current) => !current)}
                    aria-label="Changer de mode"
                    aria-pressed={isShinyMode}
                >

                    <span className="mode-switch-circle"></span>

                </button>

                <span className={isShinyMode ? "active-mode" : ""}>
                    Shiny
                </span>

            </div>


            {/* BARRE DE RECHERCHE */}

            <input
                type="text"
                className="pokemon-search"
                placeholder="Rechercher un Pokémon..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
            />


            {/* FILTRE RÉGIONAL */}

            <div className="region-filter">

                <label htmlFor="region-select">
                    Région :
                </label>

                <select
                    id="region-select"
                    value={selectedRegion}
                    onChange={(event) => setSelectedRegion(event.target.value)}
                >

                    <option value="Toutes">
                        Toutes les générations
                    </option>

                    {Object.keys(generations).map((region) => (

                        <option key={region} value={region}>
                            {region}
                        </option>

                    ))}

                </select>

            </div>


            {/* COMPTEUR */}

            <p className="collection-counter">

                {currentCollection.length} Pokémon collectés

                {isShinyMode && " Shiny"}

            </p>


            {/* CHARGEMENT */}

            {loading && (

                <p className="loading-message">
                    Chargement du Pokédex...
                </p>

            )}


            {/* AUCUN RÉSULTAT */}

            {!loading && filteredPokemon.length === 0 && (

                <p className="loading-message">
                    Aucun Pokémon trouvé.
                </p>

            )}


            {/* GRILLE */}

            <div className="pokemon-grid">

                {filteredPokemon.map((poke) => {

                    const isCollected = currentCollection.includes(poke.id);

                    return (

                        <div key={poke.id} className="pokemon-card">

                            <p className="pokemon-id">
                                #{String(poke.id).padStart(3, "0")}
                            </p>


                            {/* POKÉBALL */}

                            <button
                                type="button"
                                className={`pokeball-button ${
                                    isCollected ? "collected" : ""
                                }`}
                                onClick={() => toggleCurrentCollection(poke.id)}
                                aria-label={
                                    isCollected
                                        ? `Retirer ${poke.name} de la collection`
                                        : `Ajouter ${poke.name} à la collection`
                                }
                                aria-pressed={isCollected}
                            >

                                <span className="pokeball-center"></span>

                            </button>


                            {/* IMAGE */}

                            <img
                                src={isShinyMode ? poke.shinyImage : poke.image}
                                alt={isShinyMode ? `${poke.name} Shiny` : poke.name}
                                className="pokemon-image"
                                loading="lazy"
                            />


                            {/* NOM */}

                            <p className="pokemon-name">
                                {poke.name}
                            </p>

                        </div>

                    );

                })}

            </div>

        </main>

    );

}

export default Pokedex;
