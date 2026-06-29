import { useEffect, useState } from "react";
import type { Sala, Prenotazione, NuovaPrenotazione } from "./types";
import { getSale, getPrenotazioni, creaPrenotazione } from "./api";
import ListaPrenotazioni from "./components/ListaPrenotazioni";
import FormPrenotazione from "./components/FormPrenotazione";
import { MeshGradientBackground } from "./components/ui/mesh-gradient";

function App() {
  const [sale, setSale] = useState<Sala[]>([]);
  const [prenotazioni, setPrenotazioni] = useState<Prenotazione[]>([]);
  const [caricamento, setCaricamento] = useState(true);
  const [erroreCaricamento, setErroreCaricamento] = useState("");

  async function caricaDati() {
    try {
      const [saleResp, prenotazioniResp] = await Promise.all([
        getSale(),
        getPrenotazioni(),
      ]);
      setSale(saleResp);
      setPrenotazioni(prenotazioniResp);
    } catch {
      setErroreCaricamento(
        "Impossibile contattare il server. Controlla che il backend PHP sia avviato.",
      );
    } finally {
      setCaricamento(false);
    }
  }

  useEffect(() => {
    caricaDati();
  }, []);

  async function handleCreata(nuova: NuovaPrenotazione) {
    await creaPrenotazione(nuova);
    await caricaDati();
  }

  return (
    <div className="h-screen w-full flex justify-center items-center">
      <div className="p-4 border border-white/15 flex flex-col gap-4 isolate aspect-video w-120 rounded-xl bg-black/35 shadow-lg ring-1 ring-black/5">
        {caricamento && <p>Caricamento in corso…</p>}
        {erroreCaricamento && (
          <p className="messaggio errore">{erroreCaricamento}</p>
        )}

        {!caricamento && !erroreCaricamento && (
          <>
            <FormPrenotazione
              sale={sale}
              prenotazioni={prenotazioni}
              onCreata={handleCreata}
            />
            <ListaPrenotazioni prenotazioni={prenotazioni} />
          </>
        )}
      </div>
      <MeshGradientBackground />
    </div>
  );
}

export default App;
