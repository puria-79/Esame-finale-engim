import { useState } from "react";
import type { Sala, Prenotazione, NuovaPrenotazione } from "../types";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./ui/field";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Button } from "./ui/button";
import { ChevronDownIcon } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { toast } from "sonner";

interface FormPrenotazioneProps {
  sale: Sala[];
  prenotazioni: Prenotazione[];
  onCreata: (nuova: NuovaPrenotazione) => Promise<void>;
}

function FormPrenotazione({
  sale,
  prenotazioni,
  onCreata,
}: FormPrenotazioneProps) {
  const [salaId, setSalaId] = useState("");
  const [prenotante, setPrenotante] = useState("");
  const [data, setData] = useState<Date>();
  const [inizio, setInizio] = useState("");
  const [fine, setFine] = useState("");

  // Controlla se la sala scelta è già occupata nella fascia oraria selezionata.
  // Due fasce si sovrappongono se: inizioNuova < fineEsistente E fineNuova > inizioEsistente.
  // Gli orari sono stringhe "HH:MM": confrontarle alfabeticamente equivale a confrontarle nel tempo.
  function salaOccupata(): boolean {
    return prenotazioni.some(
      (p) =>
        p.sala_id === Number(salaId) &&
        p.data === data?.toLocaleDateString() &&
        inizio < p.fine &&
        fine > p.inizio,
    );
  }

  async function handleSubmit(evento: React.FormEvent) {
    evento.preventDefault();

    // Validazione 1: tutti i campi devono essere compilati
    if (!salaId || !prenotante || !data || !inizio || !fine) {
      toast.error("Compila tutti i campi.");
      return;
    }

    // Validazione 2: l'ora di fine deve essere successiva all'ora di inizio
    if (fine <= inizio) {
      toast.error("L'ora di fine deve essere successiva all'ora di inizio.");
      return;
    }

    // Validazione 3: la sala non deve essere già occupata in quella fascia
    if (salaOccupata()) {
      toast.error(
        "Attenzione: la sala è già occupata in questa fascia oraria.",
      );
      return;
    }

    // Tutto ok: invio al backend tramite la funzione passata dal genitore
    try {
      const dataString: string = data
        .toLocaleDateString()
        .split("/")
        .reverse()
        .join("-");
      await onCreata({
        sala_id: Number(salaId),
        prenotante,
        data: dataString,
        inizio,
        fine,
      });
      toast.success("Prenotazione salvata!");
      // Svuoto il form
      setSalaId("");
      setPrenotante("");
      setData(undefined);
      setInizio("");
      setFine("");
    } catch (err: unknown) {
      const messaggio =
        err instanceof Error ? err.message : "Errore imprevisto";
      toast.error(messaggio);
    }
  }

  // Il tasto è disabilitato se almeno un campo è vuoto
  const formCompleto = salaId && prenotante && data && inizio && fine;

  return (
    <form className="form" onSubmit={handleSubmit}>
      <FieldSet>
        <FieldLegend>Nuova prenotazione</FieldLegend>
        <FieldDescription>Prenotazione sala</FieldDescription>

        <FieldGroup>
          <Field>
            <FieldLabel>Sala</FieldLabel>
            <Select value={salaId} onValueChange={setSalaId}>
              <SelectTrigger>
                <SelectValue placeholder="— Seleziona una sala —" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Sala</SelectLabel>
                  {sale.map((sala) => (
                    <SelectItem key={sala.id} value={String(sala.id)}>
                      {sala.nome} (capienza {sala.capienza}, piano {sala.piano})
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Prenotante</FieldLabel>
            <Input
              type="text"
              value={prenotante}
              onChange={(e) => setPrenotante(e.target.value)}
              placeholder="Es. Mario Rossi"
            />
          </Field>

          <Field>
            <FieldLabel>Data</FieldLabel>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  data-empty={!data}
                  className="w-[212px] justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
                >
                  {data ? (
                    format(data, "dd/MM/yyyy")
                  ) : (
                    <span>Scegli una data</span>
                  )}
                  <ChevronDownIcon />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={data}
                  onSelect={setData}
                  defaultMonth={data}
                />
              </PopoverContent>
            </Popover>
          </Field>

          <Field className="w-fit">
            <label className="flex gap-2 justify-between">
              Ora inizio
              <input
                type="time"
                value={inizio}
                onChange={(e) => setInizio(e.target.value)}
              />
            </label>
            <label className="flex justify-between">
              Ora fine
              <input
                type="time"
                value={fine}
                onChange={(e) => setFine(e.target.value)}
              />
            </label>
          </Field>

          <Button variant="outline" type="submit" disabled={!formCompleto}>
            Prenota
          </Button>
        </FieldGroup>
      </FieldSet>
    </form>
  );
}

export default FormPrenotazione;
