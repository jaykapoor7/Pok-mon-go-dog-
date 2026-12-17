import { Block, PageHead, S4Page } from "@/sp4/site/kit";
import registerPhotos from "@/data/register-photo-credits.json";
import { MODELS } from "@/specimen/catalog";

export const metadata = { title: "Image and model licences, Junewell", description: "Licences for the photographs and 3D models Junewell shows from openly licensed sources." };

/* The one place photographs shared under attribution licences are credited,
   as those licences require. Paintings on StrayPaw are public domain (CC0). */
export default function LicencesPage() {
  return (
    <S4Page close={false}>
      <PageHead title="Image and model licences." />
      <Block title="Photographs.">
        <p>Some animal photographs on Junewell come from openly licensed sources. Each is credited here as its licence requires, and stays with its animal’s record.</p>
        <ul>
          {registerPhotos.map((photo) => (
            <li key={photo.animal_id}>
              <a href={photo.source_url} target="_blank" rel="noreferrer">{photo.straypaw_id} · {photo.photographer}</a>
              {" · "}<a href={photo.licence_url} target="_blank" rel="noreferrer">{photo.licence_url.includes("/by-sa/") ? "CC BY-SA" : photo.licence_url.includes("/by/") ? "CC BY" : "Public domain"}</a>
            </li>
          ))}
        </ul>
      </Block>
      <Block title="3D models.">
        <p>The animals on the homepage are openly licensed models from Sketchfab, shared under CC BY 4.0 and gathered in the Objaverse collection. We rebuilt each for the web: posed, scaled to real body length, simplified and compressed.</p>
        <ul>
          {Object.values(MODELS).map((m) => (
            <li key={m.url}>
              <a href={m.source} target="_blank" rel="noreferrer">{m.title} · {m.author}</a>
              {" · "}<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>, adapted
            </li>
          ))}
        </ul>
      </Block>
      <Block title="Paintings.">
        <p>The Indian paintings used across Junewell are public-domain (CC0) works from the open-access collections of The Metropolitan Museum of Art and the Cleveland Museum of Art.</p>
      </Block>
    </S4Page>
  );
}
