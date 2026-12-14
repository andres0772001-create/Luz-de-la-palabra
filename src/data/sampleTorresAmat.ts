import { BibleChapter } from '../types/bible';

/**
 * Pasajes de muestra de la traducción católica de Félix Torres Amat (dominio público).
 * Se muestran claramente marcados como datos de muestra mientras el usuario no importe
 * archivos JSON completos de la Biblia.
 */
export const SAMPLE_CHAPTERS: Record<string, BibleChapter> = {
  'gn:1': {
    libroId: 'gn',
    capitulo: 1,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'En el principio creó Dios el cielo y la tierra.' },
      { versiculo: 2, texto: 'La tierra empero estaba informe y vacía, y las tinieblas cubrían la superficie del abismo; y el Espíritu de Dios se movía sobre las aguas.' },
      { versiculo: 3, texto: 'Y dijo Dios: Sea hecha la luz. Y la luz fue hecha.' },
      { versiculo: 4, texto: 'Y vio Dios que la luz era buena; y dividió la luz de las tinieblas.' },
      { versiculo: 5, texto: 'Y llamó a la luz Día, y a las tinieblas Noche; y de la tarde y la mañana se hizo el primer día.' },
    ],
  },
  'sal:23': {
    libroId: 'sal',
    capitulo: 23,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'El Señor me rige y gobierna: nada me faltará.' },
      { versiculo: 2, texto: 'En un lugar de abundantes pastos me ha colocado; junto a aguas tranquilas y saludables me ha conducido.' },
      { versiculo: 3, texto: 'Ha confortado y convertido mi alma; me ha guiado por las sendas de la justicia, por amor de su nombre.' },
      { versiculo: 4, texto: 'Aunque camine yo por medio de sombra de muerte, no temeré mal alguno, porque tú estás conmigo: tu vara y tu báculo me han consolado.' },
      { versiculo: 5, texto: 'Has aderezado delante de mí una mesa contra los que me atribulan; has ungido con óleo mi cabeza, y mi cáliz está rebosando.' },
      { versiculo: 6, texto: 'Y tu misericordia me acompañará todos los días de mi vida, para que habite en la casa del Señor por largos días.' },
    ],
  },
  'sal:1': {
    libroId: 'sal',
    capitulo: 1,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'Bienaventurado el varón que no anduvo en el consejo de los impíos, ni se detuvo en el camino de los pecadores, ni se sentó en la cátedra de la pestilencia.' },
      { versiculo: 2, texto: 'Antes bien, en la ley del Señor está su voluntad, y en su ley medita de día y de noche.' },
      { versiculo: 3, texto: 'Será como un árbol plantado junto a las corrientes de las aguas, que dará su fruto en su tiempo; y cuya hoja no caerá, y todo cuanto hiciere prosperará.' },
    ],
  },
  'mt:5': {
    libroId: 'mt',
    capitulo: 5,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'Viendo Jesús aquella muchedumbre, subió a un monte; y después que se hubo sentado, se le acercaron sus discípulos.' },
      { versiculo: 2, texto: 'Y abriendo su boca, les enseñaba diciendo:' },
      { versiculo: 3, texto: 'Bienaventurados los pobres de espíritu, porque de ellos es el reino de los cielos.' },
      { versiculo: 4, texto: 'Bienaventurados los mansos, porque ellos poseerán la tierra.' },
      { versiculo: 5, texto: 'Bienaventurados los que lloran, porque ellos serán consolados.' },
      { versiculo: 6, texto: 'Bienaventurados los que tienen hambre y sed de justicia, porque ellos serán saciados.' },
      { versiculo: 7, texto: 'Bienaventurados los misericordiosos, porque ellos alcanzarán misericordia.' },
      { versiculo: 8, texto: 'Bienaventurados los limpios de corazón, porque ellos verán a Dios.' },
      { versiculo: 9, texto: 'Bienaventurados los pacíficos, porque ellos serán llamados hijos de Dios.' },
      { versiculo: 14, texto: 'Vosotros sois la luz del mundo. No puede ocultarse una ciudad situada sobre un monte.' },
      { versiculo: 16, texto: 'Así alumbre vuestra luz delante de los hombres, de manera que vean vuestras buenas obras, y glorifiquen a vuestro Padre que está en los cielos.' },
    ],
  },
  'lc:1': {
    libroId: 'lc',
    capitulo: 1,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 46, texto: 'Entonces dijo María: Engrandece mi alma al Señor,' },
      { versiculo: 47, texto: 'y mi espíritu se regocija en Dios mi Salvador;' },
      { versiculo: 48, texto: 'porque ha puesto los ojos en la humildad de su esclava, por tanto ya desde ahora me llamarán bienaventurada todas las generaciones.' },
      { versiculo: 49, texto: 'Porque ha hecho en mí cosas grandes el que es Todopoderoso, y cuyo nombre es santo;' },
      { versiculo: 50, texto: 'y su misericordia se derrama de generación en generación sobre los que le temen.' },
    ],
  },
  'jn:1': {
    libroId: 'jn',
    capitulo: 1,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'En el principio era el Verbo, y el Verbo estaba con Dios, y el Verbo era Dios.' },
      { versiculo: 2, texto: 'Él estaba en el principio con Dios.' },
      { versiculo: 3, texto: 'Por él fueron hechas todas las cosas, y sin él no se hizo cosa alguna de cuantas han sido hechas.' },
      { versiculo: 4, texto: 'En él estaba la vida, y la vida era la luz de los hombres.' },
      { versiculo: 5, texto: 'Y la luz resplandece en las tinieblas, y las tinieblas no la comprendieron.' },
      { versiculo: 9, texto: 'Aquella era la luz verdadera, que ilumina a todo hombre que viene a este mundo.' },
      { versiculo: 14, texto: 'Y el Verbo se hizo carne, y habitó entre nosotros; y hemos visto su gloria, gloria como de Unigénito del Padre, lleno de gracia y de verdad.' },
    ],
  },
  '1co:13': {
    libroId: '1co',
    capitulo: 13,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'Si yo hablase todas las lenguas de los hombres y de los ángeles, y no tuviese caridad, soy como un metal que suena, o campana que retiñe.' },
      { versiculo: 4, texto: 'La caridad es paciente, es benigna; la caridad no es envidiosa, no es jactanciosa, no se hincha,' },
      { versiculo: 5, texto: 'no es descortés, no busca sus propios intereses, no se irrita, no piensa mal,' },
      { versiculo: 6, texto: 'no se huelga de la injusticia, antes se complace en la verdad.' },
      { versiculo: 7, texto: 'Todo lo sobrelleva, todo lo cree, todo lo espera, todo lo soporta.' },
      { versiculo: 13, texto: 'Ahora permanecen la fe, la esperanza y la caridad, estas tres virtudes; pero la mayor de ellas es la caridad.' },
    ],
  },
  'flp:4': {
    libroId: 'flp',
    capitulo: 4,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 4, texto: 'Estad siempre alegres en el Señor; otra vez os digo que estéis alegres.' },
      { versiculo: 6, texto: 'Por nada estéis acongojados; antes bien en toda ocasión presentad a Dios vuestras peticiones mediante la oración y la súplica, acompañadas de acción de gracias.' },
      { versiculo: 7, texto: 'Y la paz de Dios, que sobrepuja todo entendimiento, guardará vuestros corazones y vuestros pensamientos en Cristo Jesús.' },
      { versiculo: 8, texto: 'Por lo demás, hermanos, todo lo que es verdadero, todo lo honesto, todo lo justo, todo lo santo, todo lo amable, todo lo de buena fama, pensad en estas cosas.' },
    ],
  },
  'ap:21': {
    libroId: 'ap',
    capitulo: 21,
    esMuestra: true,
    traduccion: 'Torres Amat (Muestra · Dominio Público)',
    versiculos: [
      { versiculo: 1, texto: 'Y vi un cielo nuevo y una tierra nueva; porque el primer cielo y la primera tierra desaparecieron, y el mar ya no existe.' },
      { versiculo: 3, texto: 'Y oí una gran voz que decía desde el trono: He aquí el tabernáculo de Dios con los hombres, y morará con ellos; y ellos serán su pueblo, y el mismo Dios estará con ellos y será su Dios.' },
      { versiculo: 4, texto: 'Y enjugará Dios toda lágrima de los ojos de ellos; y no habrá ya más muerte, ni habrá más llanto, ni clamor, ni dolor, porque las cosas primeras pasaron.' },
      { versiculo: 5, texto: 'Y el que estaba sentado en el trono dijo: He aquí que yo hago nuevas todas las cosas.' },
    ],
  },
};

export const SAMPLE_JSON_TEMPLATE = {
  traduccion: 'Torres Amat (Dominio Público)',
  libros: [
    {
      libro: 'Sal',
      capitulos: [
        {
          capitulo: 23,
          versiculos: [
            { versiculo: 1, texto: 'El Señor me rige y gobierna: nada me faltará.' },
            { versiculo: 2, texto: 'En un lugar de abundantes pastos me ha colocado; junto a aguas tranquilas y saludables me ha conducido.' },
          ],
        },
      ],
    },
  ],
};
