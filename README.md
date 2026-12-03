# Kotisiivouksen vuorosuunnittelu

Demo näyttää yhden päivän kotisiivouskäynnit yhdellä sivulla. Kun työntekijä on poissa, työnjohtaja voi valita käynnille sijaisen, joka on vapaa koko käynnin ajaksi. Sama TypeScript-funktio tarkistaa käytettävyyden sekä sijaislistaa muodostettaessa että valintaa vahvistettaessa. Muutokset tallentuvat selaimeen, ja voit palauttaa alkuperäisen tilanteen esimerkkitiedoista.

## Testaa

1. Aino on poissa Kallion käynniltä klo 10.00–12.00. Avaa **Lisää sijainen**. Eeva on vapaa, ja Sarilla on toinen käynti klo 11.00 alkaen. Valitse Eeva ja vahvista valinta.
2. Klo 12.30 alkavalle käynnille ei löydy vapaata sijaista, joten sen tilaksi jää **Tarvitsee tekijän**.
3. Päivitä sivu. Eevan valinta säilyy. Paina **Palauta esimerkkitiedot**, kun haluat aloittaa alusta.

Voit myös merkitä toisen työntekijän poissaolevaksi. Hänen päivän käyntinsä tarvitsevat silloin sijaisen, eikä häntä voi valita päivän muille käynneille. Sijaislistalla näkyy syy **Poissa tänään**.

## Kehitys ideat

Tulevaisuudessa aplikaatiota voi kehittää niin, että työnjohtaja pystyy vaihtamaan vuoroja kattaakseen päivän aikoja paremmin poissaolojen aikaan.

Lisäksi mikäli siivoojilla on tietyt vahvuudet tai erikoistumiset, voisi ne mainita aplikaatiossa myös, jotta valinta nopeutuisi.

## Käynnistä paikallisesti

```
npm install
npm run dev
```

## Julkaistu demo

Netlify julkaisee demon `main`-haarasta.

- Koontikomento `npm run build`
- Julkaisukansio `dist`

Julkaisuasetukset ovat `netlify.toml`-tiedostossa.

Mikäli haluat ohjeet englanniksi, ne löytyvät täältä: [English documentation](eng-readme.md)