
import { createContext, useContext, useEffect, useState } from "react";

const PokedexContext = createContext(null);

export function PokedexProvider({ children }) {

    // =====================================
    // 1. ÉTATS
    // =====================================

    const [pokemon, setPokemon] = useState([]);
    const [loading, setLoading] = useState(true);

    // Collection normale
    const [collected, setCollected] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("collectedPokemon") || "[]"
            );
        } catch {
            return [];
        }
    });

    // Collection Shiny
    const [collectedShiny, setCollectedShiny] = useState(() => {
        try {
            return JSON.parse(
                localStorage.getItem("collectedShinyPokemon") || "[]"
            );
        } catch {
            return [];
        }
    });


    // =====================================
    // 2. RÉCUPÉRATION DES POKÉMON
    // =====================================

    useEffect(() => {

        const controller = new AbortController();

        async function getPokemon() {

            try {

                setLoading(true);
                setPokemon([]);

                const response = await fetch(
                    "https://pokeapi.co/api/v2/pokemon-species/?limit=1025",
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error("Erreur lors de la récupération");
                }

                const data = await response.json();


                // =====================================
                // 3. RÉCUPÉRATION PAR GROUPES DE 20
                // =====================================

                for (let i = 0; i < data.results.length; i += 20) {

                    const batch = data.results.slice(i, i + 20);

                    const details = await Promise.all(

                        batch.map(async (species) => {

                            const speciesResponse = await fetch(
                                species.url,
                                { signal: controller.signal }
                            );

                            if (!speciesResponse.ok) {
                                throw new Error(
                                    "Erreur de récupération du Pokémon"
                                );
                            }

                            const speciesData = await speciesResponse.json();

                            const id = speciesData.id;


                            // Nom français
                            const frenchName = speciesData.names.find(
                                (name) => name.language.name === "fr"
                            )?.name ?? species.name;


                            // Génération d'origine
                            const generation = speciesData.generation.name;


                            // Pokédex régionaux
                            const regionalDexes =
                                speciesData.pokedex_numbers.map(
                                    (entry) => entry.pokedex.name
                                );


                            // Images normales et Shiny
                            const image =
                                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

                            const shinyImage =
                                `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/shiny/${id}.png`;


                            return {
                                id,
                                name: frenchName,
                                image,
                                shinyImage,
                                generation,
                                regionalDexes
                            };

                        })

                    );


                    if (controller.signal.aborted) {
                        return;
                    }

                    setPokemon((current) => [
                        ...current,
                        ...details
                    ]);

                }

            } catch (error) {

                if (error.name !== "AbortError") {
                    console.error("Erreur API :", error);
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        }

        getPokemon();

        return () => {
            controller.abort();
        };

    }, []);


    // =====================================
    // 4. SAUVEGARDE DES COLLECTIONS
    // =====================================

    useEffect(() => {

        localStorage.setItem(
            "collectedPokemon",
            JSON.stringify(collected)
        );

    }, [collected]);


    useEffect(() => {

        localStorage.setItem(
            "collectedShinyPokemon",
            JSON.stringify(collectedShiny)
        );

    }, [collectedShiny]);


    // =====================================
    // 5. AJOUT / RETRAIT NORMAL
    // =====================================

    function toggleCollected(id) {

        setCollected((current) => {

            if (current.includes(id)) {
                return current.filter(
                    (pokemonId) => pokemonId !== id
                );
            }

            return [...current, id];

        });

    }


    // =====================================
    // 6. AJOUT / RETRAIT SHINY
    // =====================================

    function toggleShinyCollected(id) {

        setCollectedShiny((current) => {

            if (current.includes(id)) {
                return current.filter(
                    (pokemonId) => pokemonId !== id
                );
            }

            return [...current, id];

        });

    }


    // =====================================
    // 7. CONTEXT PROVIDER
    // =====================================

    return (

        <PokedexContext.Provider

            value={{
                pokemon,
                loading,

                collected,
                toggleCollected,

                collectedShiny,
                toggleShinyCollected
            }}

        >

            {children}

        </PokedexContext.Provider>

    );

}


// =====================================
// 8. HOOK PERSONNALISÉ
// =====================================

export function usePokedex() {

    const context = useContext(PokedexContext);

    if (context === null) {

        throw new Error(
            "usePokedex doit être utilisé dans un PokedexProvider"
        );

    }

    return context;

}
