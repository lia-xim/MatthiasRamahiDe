import { versionStaticAssetUrl } from '../lib/cache'
import { toPublicMediaUrl } from '../lib/payload'

/**
 * Bildsätze für die Motorrad-Seiten.
 *
 * Alle Pfade stehen bewusst ausgeschrieben da: tools/sync-public-assets.mjs
 * liefert nur Dateien aus, die wörtlich im Quelltext vorkommen.
 *
 * Die Custom Fat Boy (Shooting vom 21.12.2026) ist eine einzelne Maschine.
 * Sie darf die Seiten prägen, wechselt sich aber mit Details und älteren Motiven
 * ab, damit die Seiten wie ein Portfolio und nicht wie eine Serie wirken.
 */
export type MotorradVisual = {
  alt: string
  width: number
  height: number
  /** Größte Datei: Lightbox, og:image, src. */
  full: string
  srcset: string
}

const visual = (alt: string, width: number, height: number, files: Array<[string, number]>): MotorradVisual => ({
  alt,
  width,
  height,
  full: files[files.length - 1][0],
  srcset: files.map(([file, w]) => `${file} ${w}w`).join(', '),
})

const visuals = {
  // Custom Bike, Shooting vom 21.12.2026 in Düsseldorf
  customHafenspitze: visual('Custom Harley-Davidson Fat Boy vor der Hafenspitze in Düsseldorf am Abend', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-abend-dsc4225-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-abend-dsc4225-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-hafenspitze-abend-dsc4225-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-hafenspitze-abend-dsc4225.webp', 1920],
  ]),
  customGraffiti: visual('Harley-Davidson Fat Boy vor einem Graffiti-Portrait mit gelben Augen', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-portrait-dsc3732-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-portrait-dsc3732-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-portrait-dsc3732-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-portrait-dsc3732.webp', 1920],
  ]),
  customGraffitiBlick: visual('Vorderer Teil einer Custom Fat Boy vor einer Graffitiwand', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-blick-dsc3791-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-blick-dsc3791-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-blick-dsc3791-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-blick-dsc3791.webp', 1920],
  ]),
  customGraffitiHoch: visual('Custom Fat Boy im Hochformat vor buntem Wandbild', 1280, 1920, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-hochformat-dsc3704-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-hochformat-dsc3704-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-hochformat-dsc3704-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-hochformat-dsc3704.webp', 1280],
  ]),
  customFront: visual('Custom Fat Boy schräg von vorn aus tiefer Perspektive', 1280, 1920, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-front-tief-dsc3823-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-front-tief-dsc3823-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-front-tief-dsc3823-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-front-tief-dsc3823.webp', 1280],
  ]),
  customGehry: visual('Custom Harley-Davidson vor den Gehry-Bauten im Düsseldorfer Medienhafen', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-gehry-dsc4326-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-gehry-dsc4326-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-medienhafen-gehry-dsc4326-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-medienhafen-gehry-dsc4326.webp', 1920],
  ]),
  customHyatt: visual('Custom Harley-Davidson vor dem Hyatt im Düsseldorfer Medienhafen', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-hyatt-dsc4132-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-hyatt-dsc4132-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-medienhafen-hyatt-dsc4132-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-medienhafen-hyatt-dsc4132.webp', 1920],
  ]),
  customFassade: visual('Custom Fat Boy vor der beleuchteten Fassade der Hafenspitze in Düsseldorf', 1920, 1536, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-fassade-dsc4019-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-fassade-dsc4019-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-hafenspitze-fassade-dsc4019-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-hafenspitze-fassade-dsc4019.webp', 1920],
  ]),
  customProfil: visual('Custom Harley-Davidson in der Seitenansicht vor einer breiten Treppe', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-profil-treppe-dsc4273-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-profil-treppe-dsc4273-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-profil-treppe-dsc4273-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-profil-treppe-dsc4273.webp', 1920],
  ]),
  customMotor: visual('V2-Motor mit Auspuffkrümmern und kupferfarbenem Tank an einem Custom Bike', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-motor-dsc3766-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-motor-dsc3766-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-motor-dsc3766-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-motor-dsc3766.webp', 1920],
  ]),
  customHinterrad: visual('Hinterrad mit kupferfarbenen Akzenten und Bremsscheibe an einem Custom Bike', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hinterrad-dsc4405-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hinterrad-dsc4405-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-hinterrad-dsc4405-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-hinterrad-dsc4405.webp', 1920],
  ]),
  customVorderrad: visual('Vorderrad mit gelochter Bremsscheibe und kupferfarbenen Speichenkanten', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-vorderrad-dsc4269-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-vorderrad-dsc4269-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-vorderrad-dsc4269-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-vorderrad-dsc4269.webp', 1920],
  ]),
  customTankkonsole: visual('Tankkonsole und Rundtacho einer Harley-Davidson Fat Boy', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tankkonsole-dsc3554-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tankkonsole-dsc3554-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-tankkonsole-dsc3554-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-tankkonsole-dsc3554.webp', 1920],
  ]),
  customLuftfilter: visual('Luftfilterdeckel mit kupferfarbener Einfassung am V2-Motor', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-luftfilter-dsc3576-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-luftfilter-dsc3576-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-luftfilter-dsc3576-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-luftfilter-dsc3576.webp', 1920],
  ]),
  customSitzbank: visual('Sitzbank mit kupferfarbener Ziernaht an einem Custom Bike', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-sitzbank-dsc3698-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-sitzbank-dsc3698-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-sitzbank-dsc3698-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-sitzbank-dsc3698.webp', 1920],
  ]),
  customRuecklicht: visual('Leuchtendes Rücklicht über dem Hinterreifen eines Custom Bikes', 1920, 1080, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-ruecklicht-dsc4415-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-ruecklicht-dsc4415-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-ruecklicht-dsc4415-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-ruecklicht-dsc4415.webp', 1920],
  ]),
  customLenker: visual('Hoher Lenker mit Spiegeln und Griffen an einem Custom Bike', 1920, 1080, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-lenker-dsc4188-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-lenker-dsc4188-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-lenker-dsc4188-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-lenker-dsc4188.webp', 1920],
  ]),
  customTankMotor: visual('Tank und Luftfilter eines Custom Bikes im Hochformat', 1280, 1920, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tank-motor-dsc4182-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tank-motor-dsc4182-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-tank-motor-dsc4182-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-tank-motor-dsc4182.webp', 1280],
  ]),
  customRahmen: visual('Sitz, Rahmen und Auspuff eines Custom Bikes im Detail', 1280, 1600, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-rahmendetail-dsc4184-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-rahmendetail-dsc4184-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-rahmendetail-dsc4184-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-rahmendetail-dsc4184.webp', 1280],
  ]),
  customGraffitiFront: visual('Custom Fat Boy aus tiefer Perspektive mit großem Vorderrad vor einer Graffitiwand', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-front-dsc3453-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-front-dsc3453-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-front-dsc3453-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-front-dsc3453.webp', 1920],
  ]),
  customGraffitiSchraeg: visual('Custom Harley-Davidson schräg von vorn vor gelb-grauem Graffiti', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-schraeg-dsc3485-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-schraeg-dsc3485-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-schraeg-dsc3485-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-schraeg-dsc3485.webp', 1920],
  ]),
  customGraffitiFrontHoch: visual('Custom Fat Boy im Hochformat, schräg von vorn vor einer Graffitiwand', 1280, 1920, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-front-hochformat-dsc3500-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-graffiti-front-hochformat-dsc3500-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-graffiti-front-hochformat-dsc3500-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-graffiti-front-hochformat-dsc3500.webp', 1280],
  ]),
  customHeckGraffiti: visual('Hinterrad, Auspuff und kupferfarbener Tank einer Custom Fat Boy vor Graffiti', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-graffiti-dsc3972-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-graffiti-dsc3972-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-heck-graffiti-dsc3972-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-heck-graffiti-dsc3972.webp', 1920],
  ]),
  customHafenspitzeTief: visual('Custom Harley-Davidson vor der erleuchteten Hafenspitze in Düsseldorf', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-tief-dsc4026-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-tief-dsc4026-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-hafenspitze-tief-dsc4026-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-hafenspitze-tief-dsc4026.webp', 1920],
  ]),
  customLobby: visual('Custom Fat Boy im Profil vor einem warm beleuchteten Eingang in Düsseldorf', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-lobby-dsc4389-2-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-hafenspitze-lobby-dsc4389-2-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-hafenspitze-lobby-dsc4389-2-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-hafenspitze-lobby-dsc4389-2.webp', 1920],
  ]),
  customHeckGlas: visual('Custom Harley-Davidson schräg von hinten mit breitem Hinterreifen vor einer Glasfassade', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-glasfassade-dsc4287-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-glasfassade-dsc4287-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-heck-glasfassade-dsc4287-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-heck-glasfassade-dsc4287.webp', 1920],
  ]),
  customHeckHafen: visual('Breiter Hinterreifen und Doppelauspuff einer Custom Fat Boy im Düsseldorfer Hafen', 1920, 1280, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-hafen-dsc4033-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-heck-hafen-dsc4033-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-heck-hafen-dsc4033-1280.webp', 1280],
    ['/assets/portfolio/motorrad-custom-fat-boy-heck-hafen-dsc4033.webp', 1920],
  ]),
  customLichterbaum: visual('Custom Harley-Davidson im Hochformat vor einem beleuchteten Weihnachtsbaum', 1280, 1920, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-lichterbaum-dsc4380-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-medienhafen-lichterbaum-dsc4380-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-medienhafen-lichterbaum-dsc4380-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-medienhafen-lichterbaum-dsc4380.webp', 1280],
  ]),
  customTankWarm: visual('Tank, Motor und Lenker einer Custom Fat Boy vor warmem Licht', 1280, 1600, [
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tank-warmlicht-dsc4399-2-480.webp', 480],
    ['/assets/optimized/grid/portfolio-motorrad-custom-fat-boy-tank-warmlicht-dsc4399-2-760.webp', 760],
    ['/assets/optimized/motorrad-custom-fat-boy-tank-warmlicht-dsc4399-2-960.webp', 960],
    ['/assets/portfolio/motorrad-custom-fat-boy-tank-warmlicht-dsc4399-2.webp', 1280],
  ]),
  // Ältere Shootings
  ninjaNacht: visual('Grüne Kawasaki Ninja 650 bei Nacht vor rotem Licht', 1920, 1281, [
    ['/uploads/payload/20250209-DSC00612-760x507.webp', 760],
    ['/uploads/payload/20250209-DSC00612-1100x734.webp', 1100],
    ['/uploads/payload/20250209-DSC00612-1920x1281.webp', 1920],
  ]),
  fahrerNacht: visual('Fahrer mit Helm auf einer grünen Kawasaki Ninja bei Nacht', 1920, 1281, [
    ['/uploads/payload/20250209-DSC00687-760x507.webp', 760],
    ['/uploads/payload/20250209-DSC00687-1100x734.webp', 1100],
    ['/uploads/payload/20250209-DSC00687-1920x1281.webp', 1920],
  ]),
  ninjaProfil: visual('Grüne Kawasaki Ninja 650 in der Seitenansicht bei Nacht', 1920, 1281, [
    ['/uploads/payload/20250209-DSC00694-760x507.webp', 760],
    ['/uploads/payload/20250209-DSC00694-1100x734.webp', 1100],
    ['/uploads/payload/20250209-DSC00694-1920x1281.webp', 1920],
  ]),
  ninjaTank: visual('Grüner Tank und Verkleidung einer Kawasaki Ninja 650', 1920, 1281, [
    ['/uploads/payload/20250209-DSC00697-760x507.webp', 760],
    ['/uploads/payload/20250209-DSC00697-1100x734.webp', 1100],
    ['/uploads/payload/20250209-DSC00697-1920x1281.webp', 1920],
  ]),
  ninjaHochformat: visual('Grüne Kawasaki Ninja im Hochformat vor rotem Licht', 1708, 2560, [
    ['/uploads/payload/20250209-DSC00706-760x1139.webp', 760],
    ['/uploads/payload/20250209-DSC00706-1100x1649.webp', 1100],
    ['/uploads/payload/20250209-DSC00706-1708x2560.webp', 1708],
  ]),
  gruppe: visual('Vier Motorradfahrer mit ihren Maschinen am Abend', 1920, 1162, [
    ['/uploads/payload/20241201-DSC09060-760x460.webp', 760],
    ['/uploads/payload/20241201-DSC09060-1100x666.webp', 1100],
    ['/uploads/payload/20241201-DSC09060-1920x1162.webp', 1920],
  ]),
  gruppeNah: visual('Motorradgruppe in Lederjacken neben ihren Maschinen', 1920, 1101, [
    ['/uploads/payload/20241201-DSC09063-760x436.webp', 760],
    ['/uploads/payload/20241201-DSC09063-1100x631.webp', 1100],
    ['/uploads/payload/20241201-DSC09063-1920x1101.webp', 1920],
  ]),
  ninjaStrasse: visual('Schwarze Kawasaki Ninja auf einer Landstraße im kühlen Abendlicht', 1920, 1281, [
    ['/uploads/payload/20250309-DSC00201-760x507.webp', 760],
    ['/uploads/payload/20250309-DSC00201-1100x734.webp', 1100],
    ['/uploads/payload/20250309-DSC00201-1920x1281.webp', 1920],
  ]),
  ninjaSilhouette: visual('Silhouette einer schwarzen Kawasaki Ninja vor hellen Fenstern', 1707, 2560, [
    ['/uploads/payload/20250414-DSC00341-1-760x1140.webp', 760],
    ['/uploads/payload/20250414-DSC00341-1-1100x1650.webp', 1100],
    ['/uploads/payload/20250414-DSC00341-1-1707x2560.webp', 1707],
  ]),
  ninjaSonnenuntergang: visual('Schwarze Kawasaki Ninja auf einem Feldweg im Sonnenuntergang', 1707, 2560, [
    ['/uploads/payload/_DSC6968-760x1140.webp', 760],
    ['/uploads/payload/_DSC6968-1100x1650.webp', 1100],
    ['/uploads/payload/_DSC6968-1707x2560.webp', 1707],
  ]),
  ninjaLowKey: visual('Schwarze Kawasaki Ninja auf dunkler Straße mit Lichtern im Hintergrund', 1707, 2560, [
    ['/uploads/payload/_DSC6982-1-760x1140.webp', 760],
    ['/uploads/payload/_DSC6982-1-1100x1650.webp', 1100],
    ['/uploads/payload/_DSC6982-1-1707x2560.webp', 1707],
  ]),
  ninjaScheinwerfer: visual('Leuchtender Scheinwerfer einer schwarzen Kawasaki Ninja in der Nacht', 1920, 2400, [
    ['/uploads/payload/_DSC6985-760x950.webp', 760],
    ['/uploads/payload/_DSC6985-1100x1375.webp', 1100],
    ['/uploads/payload/_DSC6985-1920x2400.webp', 1920],
  ]),
  duke: visual('KTM Duke mit roten Felgen am Straßenrand', 1920, 2400, [
    ['/uploads/payload/_DSC7026-760x950.webp', 760],
    ['/uploads/payload/_DSC7026-1100x1375.webp', 1100],
    ['/uploads/payload/_DSC7026-1920x2400.webp', 1920],
  ]),
  dukeTank: visual('Tank, Lenker und Spiegel einer KTM Duke', 1440, 2560, [
    ['/uploads/payload/_DSC7025-760x1351.webp', 760],
    ['/uploads/payload/_DSC7025-1100x1956.webp', 1100],
    ['/uploads/payload/_DSC7025-1440x2560.webp', 1440],
  ]),
  dukeHeck: visual('KTM Duke mit roten Felgen schräg von hinten', 1440, 2560, [
    ['/uploads/payload/_DSC7039-760x1351.webp', 760],
    ['/uploads/payload/_DSC7039-1100x1956.webp', 1100],
    ['/uploads/payload/_DSC7039-1440x2560.webp', 1440],
  ]),
} satisfies Record<string, MotorradVisual>

export type MotorradVisualKey = keyof typeof visuals

type HeroSource = { visual: MotorradVisualKey; src: string; mobile: string }

// Querformat für Desktop, eigener Hochformat-Zuschnitt für Handys, wo es ihn gibt.
const heroes = {
  hafenspitze: {
    visual: 'customHafenspitze',
    src: '/assets/optimized/motorrad-custom-fat-boy-hafenspitze-abend-dsc4225-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-hafenspitze-front-dsc4220-960.webp',
  },
  graffiti: {
    visual: 'customGraffiti',
    src: '/assets/optimized/motorrad-custom-fat-boy-graffiti-portrait-dsc3732-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-graffiti-hochformat-dsc3704-960.webp',
  },
  graffitiSchraeg: {
    visual: 'customGraffitiSchraeg',
    src: '/assets/optimized/motorrad-custom-fat-boy-graffiti-schraeg-dsc3485-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-graffiti-front-hochformat-dsc3500-960.webp',
  },
  hyatt: {
    visual: 'customHyatt',
    src: '/assets/optimized/motorrad-custom-fat-boy-medienhafen-hyatt-dsc4132-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-hafenspitze-front-dsc4220-960.webp',
  },
  profil: {
    visual: 'customProfil',
    src: '/assets/optimized/motorrad-custom-fat-boy-profil-treppe-dsc4273-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-profil-front-dsc4279-960.webp',
  },
  ruecklicht: {
    visual: 'customRuecklicht',
    src: '/assets/optimized/motorrad-custom-fat-boy-ruecklicht-dsc4415-2560.webp',
    mobile: '/assets/optimized/motorrad-custom-fat-boy-ruecklicht-dsc4415-1280.webp',
  },
  ninjaNacht: {
    visual: 'ninjaNacht',
    src: '/uploads/payload/20250209-DSC00612-2560x1708.webp',
    mobile: '/uploads/payload/20250209-DSC00706-1100x1649.webp',
  },
  fahrerNacht: {
    visual: 'fahrerNacht',
    src: '/uploads/payload/20250209-DSC00687-2560x1708.webp',
    mobile: '/uploads/payload/20250209-DSC00687-1920x1281.webp',
  },
  ninjaStrasse: {
    visual: 'ninjaStrasse',
    src: '/uploads/payload/20250309-DSC00201-2560x1708.webp',
    mobile: '/uploads/payload/_DSC6968-1100x1650.webp',
  },
  gruppe: {
    visual: 'gruppe',
    src: '/uploads/payload/20241201-DSC09060-2560x1549.webp',
    mobile: '/uploads/payload/20241201-DSC09060-1920x1162.webp',
  },
} satisfies Record<string, HeroSource>

type HeroKey = keyof typeof heroes

type MotorradVisualSet = {
  hero: HeroKey[]
  /** 9 Kacheln: breit, hoch, drei im Querformat, hoch, breit, breit, hoch. */
  gallery: MotorradVisualKey[]
  /** 6 Bildtypen: zwei große Aufmacher, danach vier kleine. */
  modules: MotorradVisualKey[]
  /** Abschnitt zum Custom-Bike-Shooting: Aufmacher und zwei Details. */
  shoot?: MotorradVisualKey[]
}

const sets: Record<string, MotorradVisualSet> = {
  'motorrad-fotografie': {
    hero: ['hafenspitze', 'graffitiSchraeg', 'ninjaNacht', 'ruecklicht'],
    gallery: ['customGraffitiFront', 'duke', 'customHeckGraffiti', 'ninjaTank', 'customTankkonsole', 'ninjaSonnenuntergang', 'customHafenspitzeTief', 'customHeckGlas', 'ninjaHochformat'],
    modules: ['customLobby', 'customMotor', 'fahrerNacht', 'customGraffitiFrontHoch', 'customTankWarm', 'customLichterbaum'],
    shoot: ['customGehry', 'customSitzbank', 'customVorderrad'],
  },
  'motorrad-fotografie-duesseldorf': {
    hero: ['hyatt', 'hafenspitze', 'ninjaNacht', 'ninjaStrasse'],
    gallery: ['customHafenspitzeTief', 'duke', 'customVorderrad', 'ninjaTank', 'customLenker', 'ninjaSilhouette', 'customGraffiti', 'ninjaNacht', 'customGraffitiFrontHoch'],
    modules: ['customLobby', 'customMotor', 'fahrerNacht', 'customLichterbaum', 'customTankWarm', 'dukeTank'],
    shoot: ['customGehry', 'customSitzbank', 'customHinterrad'],
  },
  'motorrad-fotografie-nrw': {
    hero: ['ninjaNacht', 'graffitiSchraeg', 'ninjaStrasse', 'gruppe'],
    gallery: ['customGraffitiFront', 'ninjaSonnenuntergang', 'ninjaTank', 'customHinterrad', 'gruppeNah', 'duke', 'customHeckHafen', 'ninjaProfil', 'customLichterbaum'],
    modules: ['customLobby', 'customHeckGraffiti', 'fahrerNacht', 'customGraffitiFrontHoch', 'customTankWarm', 'dukeTank'],
  },
  'motorrad-shooting-duesseldorf': {
    hero: ['ninjaStrasse', 'fahrerNacht', 'hafenspitze', 'gruppe'],
    gallery: ['customGraffitiSchraeg', 'duke', 'customHeckGraffiti', 'ninjaTank', 'customHinterrad', 'ninjaSonnenuntergang', 'ninjaProfil', 'customLobby', 'dukeHeck'],
    modules: ['fahrerNacht', 'customHafenspitzeTief', 'gruppe', 'customGraffitiFrontHoch', 'customTankWarm', 'customLichterbaum'],
  },
  'motorrad-verkaufsfotos-duesseldorf': {
    hero: ['ninjaStrasse', 'profil'],
    gallery: ['customLobby', 'dukeHeck', 'customTankkonsole', 'ninjaTank', 'customVorderrad', 'duke', 'ninjaProfil', 'customHeckGlas', 'customFront'],
    modules: ['ninjaNacht', 'customMotor', 'customLuftfilter', 'dukeTank', 'customTankWarm', 'ninjaHochformat'],
  },
  'custom-bike-fotografie': {
    hero: ['graffiti', 'hafenspitze', 'graffitiSchraeg'],
    gallery: ['customGraffitiFront', 'customTankWarm', 'customHeckGraffiti', 'customSitzbank', 'customTankkonsole', 'customRahmen', 'customHafenspitzeTief', 'customHeckGlas', 'customFront'],
    modules: ['customLobby', 'customMotor', 'customLuftfilter', 'customTankMotor', 'customLichterbaum', 'customGraffitiHoch'],
    shoot: ['customGehry', 'customLenker', 'customVorderrad'],
  },
  'biker-portrait-duesseldorf': {
    hero: ['fahrerNacht', 'gruppe', 'hafenspitze'],
    gallery: ['ninjaNacht', 'duke', 'ninjaTank', 'customLenker', 'customHeckGraffiti', 'ninjaSilhouette', 'customGraffitiSchraeg', 'customLobby', 'ninjaSonnenuntergang'],
    modules: ['gruppe', 'customHafenspitzeTief', 'customGraffitiFrontHoch', 'ninjaHochformat', 'customTankWarm', 'customLichterbaum'],
  },
}

/** /uploads/ liegt nicht im Repo: Online kommen diese Dateien vom Medienserver. */
const publicUrl = (path: string) => (path.startsWith('/uploads/') ? toPublicMediaUrl(path) : versionStaticAssetUrl(path))

const versioned = (item: MotorradVisual): MotorradVisual => ({
  ...item,
  full: publicUrl(item.full),
  srcset: item.srcset
    .split(', ')
    .map((candidate) => {
      const [path, width] = candidate.split(' ')
      return `${publicUrl(path)} ${width}`
    })
    .join(', '),
})

const cleanPath = (value: string) => value.split('?')[0]

/** Findet zu einem im CMS gepflegten Pfad Alternativtext, Maße und alle Größen. */
const registered = (raw: string): MotorradVisual | undefined => {
  const clean = cleanPath(raw)
  const base = clean.replace(/\.(?:webp|jpe?g|png)$/i, '')
  return Object.values(visuals).find(
    (item) => item.full === clean || item.full.replace(/-\d+x\d+\.webp$/, '') === base,
  )
}

const resolve = (override: unknown, key: MotorradVisualKey): MotorradVisual => {
  if (typeof override === 'string' && override.trim()) {
    const raw = override.trim()
    const known = registered(raw)
    if (known) return versioned(known)
    return { ...versioned(visuals[key]), alt: 'Motorradaufnahme von Matthias Ramahi', full: publicUrl(raw), srcset: '' }
  }
  return versioned(visuals[key])
}

type Overrides = { hero?: unknown[]; gallery?: unknown[]; modules?: unknown[] }

export function motorradVisualsFor(legacyFile: string, overrides: Overrides = {}) {
  const slug = legacyFile.replace(/^\/+/, '').replace(/\.html$/, '')
  const set = sets[slug] || sets['motorrad-fotografie']

  // Im CMS gepflegte Hero-Bilder ersetzen den ganzen Satz, damit dort sichtbar
  // bleibt, was die Seite zeigt.
  const heroOverrides = (overrides.hero || []).filter((value): value is string => typeof value === 'string' && Boolean(value.trim()))
  const heroSource = heroOverrides.length
    ? heroOverrides.map((raw) => {
        const known = registered(raw)
        const match = known && Object.values(heroes).find((hero) => visuals[hero.visual] === known)
        return match ? { src: match.src, mobile: match.mobile as string | undefined } : { src: raw, mobile: undefined }
      })
    : set.hero.map((key) => ({ src: heroes[key].src, mobile: heroes[key].mobile as string | undefined }))

  return {
    hero: heroSource.map(({ src, mobile }) => ({ src: publicUrl(src), mobile: mobile && publicUrl(mobile) })),
    ogImage: heroOverrides[0] || visuals[heroes[set.hero[0]].visual].full,
    gallery: set.gallery.map((key, index) => resolve(overrides.gallery?.[index], key)),
    modules: set.modules.map((key, index) => resolve(overrides.modules?.[index], key)),
    shoot: set.shoot?.map((key) => versioned(visuals[key])) || [],
  }
}
