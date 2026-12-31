// What the page for running clubs says. Pure, so that `npm test` can hold every
// sentence to the rules of the app: functions/team_board.js (the top 5, the 5 people,
// the months), team_share.js (3 hours) and team_eligibility.js (on foot), in the
// app's repository.

import type { Locale } from "@/lib/site-i18n";

export type ClubsCopy = {
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  intro: string;
  steps: { title: string; body: string }[];
  scan: string;
  shots: string[];
  asksTitle: string;
  asks: { question: string; answer: string }[];
  helpTitle: string;
  help: string;
  /** On the home page. */
  invite: { title: string; body: string; link: string };
};

export const CLUBS_EMAIL = "info@flowtr.app";

/** Real screens of the app with made-up people, in the order of `shots`; each one is there in each language. */
export const SCREENS = ["equipa", "ranking", "mapa"] as const;
export const clubsScreen = (screen: (typeof SCREENS)[number], locale: Locale) =>
  `/app-marketing/clubes/${screen}-${locale}.webp`;

export const clubsCopy: Record<Locale, ClubsCopy> = {
  pt: {
    meta: {
      title: "Clubes de corrida: o teu clube no mapa — Flowtr",
      description:
        "Cria a equipa do teu clube na Flowtr e partilha o link ou o QR. Todos os meses há um ranking de equipas, e contam os 5 melhores de cada uma.",
    },
    eyebrow: "Clubes de corrida",
    title: "O teu clube no mapa.",
    intro:
      "A Flowtr é um jogo no mapa real: corres ou caminhas, fechas uma volta e conquistas território. Cria a equipa do clube, partilha o link e as corridas e caminhadas de cada pessoa passam a contar para ela e para o clube. O ranking de equipas recomeça todos os meses.",
    steps: [
      {
        title: "Cria a equipa",
        body: "Na app, com a tua conta, abre o menu, toca em Equipas e em «Criar equipa». Escolhe o nome e a imagem do clube.",
      },
      {
        title: "Partilha o link ou o QR",
        body: "Manda o link para o grupo do clube. No treino, abre-o num computador: aparece um QR grande, para toda a gente entrar com o telemóvel.",
      },
      {
        title: "Corram como sempre",
        body: "Cada pessoa grava a sua corrida com a Flowtr. Conta para ela e para o clube, e a volta que fechar passa a ser território no mapa.",
      },
    ],
    scan: "Ou aponta a câmara do telemóvel:",
    shots: ["A equipa", "O ranking de equipas", "O mapa"],
    asksTitle: "O que um clube pergunta primeiro",
    asks: [
      {
        question: "Quem corre menos prejudica a equipa?",
        answer:
          "Não. Contam os 5 melhores: somam-se os quilómetros das cinco pessoas que mais fizerem no mês. Quem corre menos nunca baixa o resultado do clube, e a lista da equipa nunca diz quem ficou em último. O ranking de território faz-se da mesma maneira.",
      },
      {
        question: "Se treinarmos juntos, roubamo-nos uns aos outros?",
        answer:
          "Não. Cada colega de equipa que fecha a mesma volta até 3 horas depois fica com o seu território. Passado esse tempo, os colegas também o podem conquistar, como qualquer pessoa de fora da equipa pode a qualquer momento.",
      },
      {
        question: "E quem usa relógio (Garmin, Apple Watch)?",
        answer:
          "Corre com ele à vontade e leva a Flowtr no bolso, com o ecrã bloqueado: é ela que tem de gravar. Um ficheiro GPX importado fica só no histórico da pessoa e não conta para a equipa nem dá território.",
      },
      {
        question: "Quando entramos no ranking?",
        answer:
          "Em cada mês, assim que 5 pessoas da equipa tiverem corrido ou caminhado. O ranking recomeça no primeiro dia de cada mês, e há também um do ano.",
      },
      {
        question: "A bicicleta e a passadeira contam?",
        answer:
          "Para a equipa, não. Contam as corridas e caminhadas ao ar livre, medidas pelo GPS do telemóvel.",
      },
    ],
    helpTitle: "Queres ajuda com o teu clube?",
    help: "Escreve-nos para",
    invite: {
      title: "És de um clube de corrida?",
      body: "Cria a equipa e partilha o link. Todos os meses há um ranking de equipas, e contam os 5 melhores de cada uma.",
      link: "O teu clube no mapa",
    },
  },
  en: {
    meta: {
      title: "Running clubs: put your club on the map — Flowtr",
      description:
        "Create your club's team on Flowtr and share the link or the QR code. Every month there's a team ranking, and each team's top 5 count.",
    },
    eyebrow: "Running clubs",
    title: "Put your club on the map.",
    intro:
      "Flowtr is a game on the real map: run or walk, close a loop and conquer territory. Create your club's team, share the link, and each person's runs and walks count for them and for the club. The team ranking starts again every month.",
    steps: [
      {
        title: "Create the team",
        body: "In the app, signed in to your account, open the menu, tap Teams and then “Create a team”. Give it your club's name and picture.",
      },
      {
        title: "Share the link or the QR code",
        body: "Send the link to your club's group chat. At training, open it on a computer: it shows a big QR code, so everyone can join from their phone.",
      },
      {
        title: "Run as you always do",
        body: "Each person records their own run with Flowtr. It counts for them and for the club, and the loop they close becomes territory on the map.",
      },
    ],
    scan: "Or point your phone's camera here:",
    shots: ["The team", "The team ranking", "The map"],
    asksTitle: "What clubs ask first",
    asks: [
      {
        question: "Does someone who runs less hurt the team?",
        answer:
          "No. Only the top 5 count: the score is the kilometres of the five people who do the most that month, added up. Someone who runs less never lowers it, and the team's list never says who came last. The territory ranking works the same way.",
      },
      {
        question: "If we train together, do we steal from each other?",
        answer:
          "No. Every teammate who closes the same loop up to 3 hours later keeps their own territory. After that, teammates can take it too, just as anyone outside the team can at any time.",
      },
      {
        question: "What about people who use a watch (Garmin, Apple Watch)?",
        answer:
          "Wear it as usual and carry Flowtr in your pocket with the screen locked: Flowtr has to do the recording. An imported GPX file only goes into that person's history. It doesn't count for the team or for territory.",
      },
      {
        question: "When do we get into the ranking?",
        answer:
          "In any month, as soon as 5 people from the team have run or walked. The ranking starts again on the first day of every month, and there is a yearly one too.",
      },
      {
        question: "Do cycling and the treadmill count?",
        answer:
          "Not for the team. What counts is running and walking outdoors, measured by your phone's GPS.",
      },
    ],
    helpTitle: "Want a hand with your club?",
    help: "Email us at",
    invite: {
      title: "In a running club?",
      body: "Create the team and share the link. Every month there's a team ranking, and each team's top 5 count.",
      link: "Put your club on the map",
    },
  },
  es: {
    meta: {
      title: "Clubes de running: tu club en el mapa — Flowtr",
      description:
        "Crea el equipo de tu club en Flowtr y comparte el enlace o el código QR. Cada mes hay un ranking de equipos, y cuentan los 5 mejores de cada uno.",
    },
    eyebrow: "Clubes de running",
    title: "Tu club en el mapa.",
    intro:
      "Flowtr es un juego en el mapa real: corres o caminas, cierras una vuelta y conquistas territorio. Crea el equipo del club, comparte el enlace y las carreras y caminatas de cada persona cuentan para ella y para el club. El ranking de equipos empieza de nuevo cada mes.",
    steps: [
      {
        title: "Crea el equipo",
        body: "En la app, con tu cuenta, abre el menú, pulsa Equipos y después «Crear equipo». Ponle el nombre y la imagen del club.",
      },
      {
        title: "Comparte el enlace o el QR",
        body: "Envía el enlace al grupo del club. En el entrenamiento, ábrelo en un ordenador: aparece un código QR grande, para que todos entren con el móvil.",
      },
      {
        title: "A correr, como siempre",
        body: "Cada persona graba su carrera con Flowtr. Cuenta para ella y para el club, y la vuelta que cierre se convierte en territorio en el mapa.",
      },
    ],
    scan: "O apunta con la cámara del móvil:",
    shots: ["El equipo", "El ranking de equipos", "El mapa"],
    asksTitle: "Lo primero que pregunta un club",
    asks: [
      {
        question: "¿Quien corre menos perjudica al equipo?",
        answer:
          "No. Cuentan los 5 mejores: se suman los kilómetros de las cinco personas que más hagan en el mes. Quien corre menos nunca baja el resultado del club, y la lista del equipo nunca dice quién quedó último. El ranking de territorio funciona igual.",
      },
      {
        question: "Si entrenamos juntos, ¿nos robamos unos a otros?",
        answer:
          "No. Cada compañero de equipo que cierra la misma vuelta hasta 3 horas después se queda con su territorio. Pasado ese tiempo, los compañeros también pueden conquistarlo, como cualquier persona de fuera del equipo en cualquier momento.",
      },
      {
        question: "¿Y quien usa reloj (Garmin, Apple Watch)?",
        answer:
          "Que corra con él sin problema y lleve Flowtr en el bolsillo, con la pantalla bloqueada: es Flowtr la que tiene que grabar. Un archivo GPX importado se queda solo en el historial de esa persona y no cuenta para el equipo ni da territorio.",
      },
      {
        question: "¿Cuándo entramos en el ranking?",
        answer:
          "Cada mes, en cuanto 5 personas del equipo hayan corrido o caminado. El ranking empieza de nuevo el primer día de cada mes, y también hay uno del año.",
      },
      {
        question: "¿Cuentan la bicicleta y la cinta de correr?",
        answer:
          "Para el equipo, no. Cuentan las carreras y caminatas al aire libre, medidas por el GPS del móvil.",
      },
    ],
    helpTitle: "¿Quieres ayuda con tu club?",
    help: "Escríbenos a",
    invite: {
      title: "¿Eres de un club de running?",
      body: "Crea el equipo y comparte el enlace. Cada mes hay un ranking de equipos, y cuentan los 5 mejores de cada uno.",
      link: "Tu club en el mapa",
    },
  },
};
