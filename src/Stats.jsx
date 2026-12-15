
import { usePokedex } from "./PokedexContext.jsx";
import "./Stats.css";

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
// 2. COMPOSANT STATS
// =====================================

function Stats() {

    const {
        pokemon,
        collected,
        loading
    } = usePokedex();


    // =====================================
    // 3. CALCUL DES STATISTIQUES
    // =====================================

    function calculateStats(generation = null) {

        const generationPokemon = generation
            ? pokemon.filter(
                (poke) => poke.generation === generation
            )
            : pokemon;

        const total = generationPokemon.length;

        const owned = generationPokemon.filter(
            (poke) => collected.includes(poke.id)
        ).length;

        const percentage = total > 0
            ? (owned / total) * 100
            : 0;

        return {
            owned,
            total,
            percentage
        };

    }


    // =====================================
    // 4. AFFICHAGE D'UNE JAUGE
    // =====================================

    function ProgressBar({ name, stats }) {

        return (

            <div className="stats-region">

                <div className="stats-region-header">

                    <h3>{name}</h3>

                    <span>
                        {stats.percentage.toFixed(1)} %
                    </span>

                </div>

                <div className="stats-progress-background">

                    <div
                        className="stats-progress-fill"
                        style={{
                            width: `${stats.percentage}%`
                        }}
                    />

                </div>

                <p>
                    {stats.owned} / {stats.total} Pokémon
                </p>

            </div>

        );

    }


    // =====================================
    // 5. CHARGEMENT
    // =====================================

    if (loading) {

        return (

            <main className="stats-container">

                <h1>Statistiques de collection</h1>

                <p>Chargement des statistiques...</p>

            </main>

        );

    }


    // =====================================
    // 6. STATISTIQUES GÉNÉRALES
    // =====================================

    const nationalStats = calculateStats();


    // =====================================
    // 7. AFFICHAGE JSX
    // =====================================

    return (

        <main className="stats-container">

            <h1>Statistiques de collection</h1>


            {/* Pokédex national */}

            <section className="stats-national">

                <h2>Pokédex national</h2>

                <ProgressBar
                    name="Toutes les générations"
                    stats={nationalStats}
                />

            </section>


            {/* Progression par génération */}

            <section className="stats-regions">

                <h2>Progression régionale</h2>

                {Object.entries(generations).map(([name, generation]) => (

                    <ProgressBar
                        key={name}
                        name={name}
                        stats={calculateStats(generation)}
                    />

                ))}

            </section>

        </main>

    );

}

export default Stats;
