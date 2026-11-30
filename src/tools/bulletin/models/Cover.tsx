import churchLogo from '../../../assets/logo-iasd-belem-vertical-branco.png'
import { SelectField, TextField } from '../../../components/Field'
import { Segmented } from '../../../components/Segmented'
import { ImageField } from '../../../components/page-builder/ImageField'
import { defineModel } from '../../../components/page-builder/types'
import type {
  FormProps,
  ModelProps,
} from '../../../components/page-builder/types'
import {
  MONTH_NAMES,
  coverSubtitle,
  titleSize,
  yearOptions,
} from '../../../lib/format'
import type { CoverData } from '../types'
import styles from './Cover.module.css'
import page from './Page.module.css'
import { Sheet } from './Sheet'
import { CHURCH_LOGO_ALT } from '../../../lib/church'

function Preview({ data }: ModelProps<CoverData>) {
  return (
    <Sheet>
      {data.image && <img className={page.photo} src={data.image.src} alt="" />}
      <div className={styles.shade} />
      {!data.image && (
        <img className={styles.logo} src={churchLogo} alt={CHURCH_LOGO_ALT} />
      )}
      <div className={styles.heading}>
        <h1
          className={`${page.title} ${styles.title}`}
          style={{ fontSize: `${titleSize(data.title, 14)}cqw` }}
        >
          {data.title}
        </h1>
      </div>
      {coverSubtitle(data) && (
        <p className={styles.subtitle}>{coverSubtitle(data)}</p>
      )}
    </Sheet>
  )
}

function Form({ data, onChange }: FormProps<CoverData>) {
  return (
    <>
      <TextField
        label="Título"
        value={data.title}
        maxLength={40}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <Segmented
        label="Formato do subtítulo"
        value={data.subtitleMode}
        options={[
          { value: 'month', label: 'Mês e ano' },
          { value: 'text', label: 'Texto livre' },
        ]}
        onChange={(subtitleMode) => onChange({ subtitleMode })}
      />
      {data.subtitleMode === 'text' ? (
        <TextField
          label="Subtítulo"
          hint="Aparece na faixa dourada."
          value={data.subtitle}
          onChange={(event) => onChange({ subtitle: event.target.value })}
        />
      ) : (
        <div className={styles.row}>
          <SelectField
            label="Mês"
            value={data.subtitleMonth}
            options={MONTH_NAMES}
            onChange={(event) =>
              onChange({ subtitleMonth: event.target.value })
            }
          />
          <SelectField
            label="Ano"
            value={data.subtitleYear}
            options={[
              ...new Set([...yearOptions(new Date()), data.subtitleYear]),
            ].sort()}
            onChange={(event) => onChange({ subtitleYear: event.target.value })}
          />
        </div>
      )}
      <ImageField
        label="Foto de fundo"
        hint="A foto é escurecida embaixo para o título ficar legível."
        value={data.image}
        onChange={(image) => onChange({ image })}
      />
    </>
  )
}

export const cover = defineModel<CoverData>({
  type: 'cover',
  name: 'Capa',
  description: 'Título, mês e foto de fundo',
  persisted: true,
  defaults: () => ({
    title: 'Boletim informativo',
    subtitle: '',
    subtitleMode: 'month',
    subtitleMonth: MONTH_NAMES[new Date().getMonth()],
    subtitleYear: String(new Date().getFullYear()),
    image: null,
  }),
  summary: (data) => data.title,
  Preview,
  Form,
})
