import churchLogo from '../../../assets/logo-iasd-belem-vertical-branco.png'
import { SelectField, TextField } from '../../../components/Field'
import { Segmented } from '../../../components/Segmented'
import { ImageField } from '../../../components/page-builder/ImageField'
import { twoDigits } from '../../../components/page-builder/EventsField'
import { defineModel } from '../../../components/page-builder/types'
import type {
  FormProps,
  ModelProps,
} from '../../../components/page-builder/types'
import { CHURCH_LOGO_ALT } from '../../../lib/church'
import { joinParts, longDate, titleSize } from '../../../lib/format'
import {
  SERVICE_DAYS,
  serviceTag,
  serviceWhen,
  upcomingDates,
} from '../service'
import type { ServiceData, ServiceDay } from '../types'
import { hourProps, minuteProps } from './Event'
import page from './Page.module.css'
import styles from './Service.module.css'
import { Sheet } from './Sheet'

function Preview({ data }: ModelProps<ServiceData>) {
  const when = serviceWhen(data)

  return (
    <Sheet>
      {data.image && <img className={page.photo} src={data.image.src} alt="" />}
      <div className={styles.shade} />
      {!data.image && (
        <img className={styles.logo} src={churchLogo} alt={CHURCH_LOGO_ALT} />
      )}
      <div className={styles.body}>
        <span className={styles.tag}>{serviceTag(data.day)}</span>
        <h1
          className={`${page.title} ${styles.title}`}
          style={{ fontSize: `${titleSize(data.message, 12)}cqw` }}
        >
          {data.message}
        </h1>
        {data.preacher && <p className={styles.preacher}>{data.preacher}</p>}
        {when && (
          <div className={styles.when}>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18" />
              <path d="M8 3v4" />
              <path d="M16 3v4" />
            </svg>
            <span>{when}</span>
          </div>
        )}
      </div>
    </Sheet>
  )
}

const DAYS = Object.entries(SERVICE_DAYS).map(([value, { label }]) => ({
  value: value as ServiceDay,
  label,
}))

function dayDefaults(day: ServiceDay) {
  const { hour, minute } = SERVICE_DAYS[day]

  return { day, date: upcomingDates(day, new Date(), 1)[0], hour, minute }
}

function Form({ data, onChange }: FormProps<ServiceData>) {
  const upcoming = upcomingDates(data.day, new Date())
  // A date that has already passed stays selectable instead of silently changing.
  const dates =
    data.date && !upcoming.includes(data.date)
      ? [data.date, ...upcoming]
      : upcoming

  return (
    <>
      <Segmented
        label="Dia do culto"
        value={data.day}
        options={DAYS}
        onChange={(day) => onChange(dayDefaults(day))}
      />
      <SelectField
        label="Data"
        value={data.date}
        options={dates.map((date) => ({ value: date, label: longDate(date) }))}
        onChange={(event) => onChange({ date: event.target.value })}
      />
      <div className={styles.time}>
        <TextField
          label="Hora"
          {...hourProps}
          value={data.hour}
          onChange={(event) =>
            onChange({ hour: twoDigits(event.target.value, 23) })
          }
        />
        <TextField
          label="Minuto"
          {...minuteProps}
          value={data.minute}
          onChange={(event) =>
            onChange({ minute: twoDigits(event.target.value, 59) })
          }
        />
      </div>
      <TextField
        label="Título da mensagem"
        value={data.message}
        maxLength={60}
        onChange={(event) => onChange({ message: event.target.value })}
      />
      <TextField
        label="Nome do pregador"
        value={data.preacher}
        maxLength={40}
        onChange={(event) => onChange({ preacher: event.target.value })}
      />
      <ImageField
        label="Foto de fundo"
        hint="A foto é escurecida embaixo para o texto ficar legível."
        value={data.image}
        onChange={(image) => onChange({ image })}
      />
    </>
  )
}

export const service = defineModel<ServiceData>({
  type: 'service',
  name: 'Culto',
  description: 'Pregador, mensagem, dia e foto de fundo',
  defaults: () => ({
    ...dayDefaults('sabado'),
    message: 'A fé que vence',
    preacher: 'Pr. João Silva',
    image: null,
  }),
  summary: (data) => joinParts([data.message, longDate(data.date)]),
  Preview,
  Form,
})
