import type { Prenotazione } from "../types";
import { ScrollArea } from "./ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";

interface ListaPrenotazioniProps {
  prenotazioni: Prenotazione[];
}

function ListaPrenotazioni({ prenotazioni }: ListaPrenotazioniProps) {
  // Se non c'è nulla da mostrare, esco subito con un messaggio.
  if (prenotazioni.length === 0) {
    return <p className="vuoto">Nessuna prenotazione presente.</p>;
  }

  return (
    <ScrollArea className="h-48">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Sala</TableHead>
            <TableHead>Prenotante</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Orario</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prenotazioni.map((p) => (
            <TableRow key={p.id}>
              <TableCell>{p.sala_nome}</TableCell>
              <TableCell>{p.prenotante}</TableCell>
              <TableCell>{p.data.split("-").reverse().join("/")}</TableCell>
              <TableCell>
                {p.inizio} – {p.fine}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </ScrollArea>
  );
}

export default ListaPrenotazioni;
