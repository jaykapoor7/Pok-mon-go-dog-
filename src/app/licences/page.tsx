import { Block, PageHead, S4Page } from "@/sp4/site/kit";
import registerPhotos from "@/data/register-photo-credits.json";

export const metadata = { title: "Image and data licences, Junewell", description: "Licences for the photographs, satellite imagery and map data Junewell shows from openly licensed sources." };

/* The one place photographs shared under attribution licences are credited,
   as those licences require. Paintings on StrayPaw are public domain (CC0). */
export default function LicencesPage() {
  return (
    <S4Page close={false}>
      <PageHead title="Image and data licences." />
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
      <Block title="Maps and satellite imagery.">
        <p>The landscapes on the homepage are real places, drawn from open data. The herds, clinic visits and laboratory results shown over them are illustrative.</p>
        <ul>
          <li>Contains modified Copernicus Sentinel data 2024 and 2025, processed by Junewell. <a href="https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice" target="_blank" rel="noreferrer">Sentinel data legal notice</a></li>
          <li>Map features: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>, available under the Open Database Licence.</li>
          <li>Elevation: <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noreferrer">Terrain Tiles on AWS Open Data</a>, built from SRTM and other public sources.</li>
        </ul>
      </Block>
      <Block title="Paintings.">
        <p>The Indian paintings used across Junewell are public-domain (CC0) works from the open-access collections of The Metropolitan Museum of Art and the Cleveland Museum of Art.</p>
      </Block>
    </S4Page>
  );
}
