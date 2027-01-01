import { useEffect, useState } from "react";
import { Trusted, trustedPerson } from "../db/repo";

/** La petite mention en bas de l'Aide et du jardin zen. */
export default function Notice({ person }: { person?: Trusted | null }) {
  const [saved, setSaved] = useState<Trusted | null>(null);
  useEffect(() => {
    if (person === undefined) trustedPerson().then(setSaved);
  }, [person]);
  const shown = person === undefined ? saved : person;

  return (
    <p className="care glass">
      Nido ne remplace pas une aide. N’hésite pas à contacter une personne de confiance.
      {shown?.name && (
        <strong>
          {" "}
          Pour toi : {shown.name}
          {shown.contact && `, ${shown.contact}`}.
        </strong>
      )}
    </p>
  );
}
