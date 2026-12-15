
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Pokedex from "./Pokedex.jsx";
import Stats from "./Stats.jsx";
import { PokedexProvider } from "./PokedexContext.jsx";

function App() {
    return (
        <PokedexProvider>
            <BrowserRouter>

                <nav className="main-nav">
                    <Link to="/">Pokédex</Link>
                    <Link to="/stats">Statistiques</Link>
                </nav>

                <Routes>
                    <Route path="/" element={<Pokedex />} />
                    <Route path="/stats" element={<Stats />} />
                </Routes>

            </BrowserRouter>
        </PokedexProvider>
    );
}

export default App;
