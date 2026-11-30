import { TextAreaField, TextField } from '../../../components/Field'
import { Segmented } from '../../../components/Segmented'
import { ImageField } from '../../../components/page-builder/ImageField'
import { defineModel } from '../../../components/page-builder/types'
import type {
  FormProps,
  ModelProps,
} from '../../../components/page-builder/types'
import { twoDigits } from '../../../components/page-builder/EventsField'
import {
  eventDate,
  eventTime,
  joinParts,
  longDate,
  titleSize,
  validateEventDates,
  validateEventTime,
  validateLink,
} from '../../../lib/format'
import type { EventData } from '../types'
import { ArrowIcon } from './ArrowIcon'
import styles from './Event.module.css'
import page from './Page.module.css'
import { Sheet } from './Sheet'

function Preview({ data }: ModelProps<EventData>) {
  const hasButton = Boolean(data.link.trim()) && !validateLink(data.link)
  const when = joinParts([eventDate(data), eventTime(data)])

  return (
    <Sheet>
      <div className={styles.photo}>
        {data.image && (
          <img className={page.photo} src={data.image.src} alt="" />
        )}
        <div className={styles.fade} />
        <span className={styles.tag}>Evento</span>
      </div>
      <div className={styles.body}>
        <h1
          className={page.title}
          style={{ fontSize: `${titleSize(data.name, 11)}cqw` }}
        >
          {data.name}
        </h1>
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
        <p className={page.text}>{data.description}</p>
        <div className={styles.price}>
          {hasButton ? (
            <>
              <div className={styles.priceGroup}>
                <span className={styles.priceLabel}>Valor</span>
                <span className={styles.priceValue}>
                  {data.price || 'Gratuito'}
                </span>
              </div>
              <span className={`${page.button} ${styles.button}`}>
                {data.button}
                <ArrowIcon />
              </span>
            </>
          ) : (
            <>
              <span className={styles.priceLabel}>Valor</span>
              <span className={styles.priceValue}>
                {data.price || 'Gratuito'}
              </span>
            </>
          )}
        </div>
      </div>
    </Sheet>
  )
}

export const hourProps = {
  type: 'number',
  inputMode: 'numeric',
  min: 0,
  max: 23,
  placeholder: '19',
} as const
export const minuteProps = {
  type: 'number',
  inputMode: 'numeric',
  min: 0,
  max: 59,
  step: 5,
  placeholder: '00',
} as const

function Form({ data, onChange }: FormProps<EventData>) {
  const dateErrors = validateEventDates(data)
  const errors = validateEventTime(data)

  return (
    <>
      <TextField
        label="Nome do evento"
        value={data.name}
        maxLength={40}
        onChange={(event) => onChange({ name: event.target.value })}
      />
      <div className={styles.time}>
        <TextField
          label="Data de início"
          type="date"
          value={data.date}
          error={dateErrors.date}
          onChange={(event) => onChange({ date: event.target.value })}
        />
        <TextField
          label="Data de término"
          hint="Opcional."
          type="date"
          value={data.endDate}
          error={dateErrors.endDate}
          onChange={(event) => onChange({ endDate: event.target.value })}
        />
      </div>
      <div className={styles.time}>
        <TextField
          label="Hora de início"
          {...hourProps}
          value={data.startHour}
          error={errors.start}
          onChange={(event) =>
            onChange({ startHour: twoDigits(event.target.value, 23) })
          }
        />
        <TextField
          label="Minuto de início"
          {...minuteProps}
          value={data.startMinute}
          onChange={(event) =>
            onChange({ startMinute: twoDigits(event.target.value, 59) })
          }
        />
        <TextField
          label="Hora de término"
          hint="Opcional."
          {...hourProps}
          value={data.endHour}
          error={errors.end}
          onChange={(event) =>
            onChange({ endHour: twoDigits(event.target.value, 23) })
          }
        />
        <TextField
          label="Minuto de término"
          {...minuteProps}
          value={data.endMinute}
          onChange={(event) =>
            onChange({ endMinute: twoDigits(event.target.value, 59) })
          }
        />
      </div>
      <TextAreaField
        label="Descrição"
        rows={5}
        maxLength={280}
        value={data.description}
        onChange={(event) => onChange({ description: event.target.value })}
      />
      <TextField
        label="Valor"
        hint="Deixe em branco para mostrar “Gratuito”."
        value={data.price}
        onChange={(event) => onChange({ price: event.target.value })}
      />
      <TextField
        label="Link (opcional)"
        hint="Com link, aparece um botão no rodapé."
        type="url"
        inputMode="url"
        placeholder="https://…"
        value={data.link}
        error={validateLink(data.link) || undefined}
        onChange={(event) => onChange({ link: event.target.value })}
      />
      {data.link.trim() && (
        <Segmented
          label="Texto do botão"
          value={data.button}
          options={[
            { value: 'Inscreva-se', label: 'Inscreva-se' },
            { value: 'Saiba mais', label: 'Saiba mais' },
          ]}
          onChange={(button) => onChange({ button })}
        />
      )}
      <ImageField
        label="Foto do evento"
        value={data.image}
        onChange={(image) => onChange({ image })}
      />
    </>
  )
}

export const event = defineModel<EventData>({
  type: 'event',
  name: 'Evento',
  description: 'Destaque com foto, data e valor',
  defaults: () => ({
    name: 'Retiro de casais',
    date: '',
    endDate: '',
    startHour: '9',
    startMinute: '',
    endHour: '17',
    endMinute: '',
    description:
      'Um dia inteiro para cuidar do casamento, com palestras, almoço e momentos a dois. Vagas limitadas: inscreva-se na secretaria.',
    price: 'R$ 120 por casal',
    link: '',
    button: 'Inscreva-se',
    image: null,
  }),
  summary: (data) => joinParts([data.name, longDate(data.date)]),
  Preview,
  Form,
})
