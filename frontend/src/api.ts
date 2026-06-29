// Qui stanno tutte le chiamate HTTP al backend PHP, in un posto solo.
// Tenere le fetch separate dai componenti rende il codice più ordinato:
// i componenti pensano alla grafica, questo file pensa a "parlare" col server.

import type { Sala, Prenotazione, NuovaPrenotazione } from "./types";

const API_URL = "http://localhost/~tecnicoweb";

export async function getSale(): Promise<Sala[]> {
  const risposta = await fetch(`${API_URL}/sale.php`);
  if (!risposta.ok) {
    throw new Error("Errore nel caricamento delle sale");
  }
  return risposta.json();
}

export async function getPrenotazioni(): Promise<Prenotazione[]> {
  const risposta = await fetch(`${API_URL}/prenotazioni.php`);
  if (!risposta.ok) {
    throw new Error("Errore nel caricamento delle prenotazioni");
  }
  return risposta.json();
}

export async function creaPrenotazione(dati: NuovaPrenotazione): Promise<void> {
  const risposta = await fetch(`${API_URL}/crea.php`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dati),
  });

  if (!risposta.ok) {
    const corpo = (await risposta.json().catch(() => ({}))) as {
      errore?: string;
    };
    throw new Error(
      corpo.errore ?? "Errore nel salvataggio della prenotazione",
    );
  }
}
