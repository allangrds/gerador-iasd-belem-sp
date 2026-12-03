import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import DatePicker from 'react-datepicker'
import { ptBR } from 'date-fns/locale/pt-BR'
import 'react-datepicker/dist/react-datepicker.css'
import type { ChangeEvent, HTMLAttributes } from 'react'
import fields from '../../components/Field.module.css'
import styles from './DateTimeFields.module.css'
import { brazilianDate, isoDate } from './date'

type Props = { value: string; onChange: (value: string) => void }
export function validTime(value: string) {
  return !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
}
function mask(value: string, time: boolean) {
  const digits = value.replace(/\D/g, '').slice(0, time ? 4 : 8)
  const groups = [
    digits.slice(0, 2),
    digits.slice(2, 4),
    ...(time ? [] : [digits.slice(4)]),
  ]
  return groups.filter(Boolean).join(time ? ':' : '/')
}
function MaskedField({
  value,
  onChange,
  time = false,
}: Props & { time?: boolean }) {
  const id = useId()
  const ref = useRef<HTMLInputElement>(null)
  const cursor = useRef<number | null>(null)
  const error =
    value && (time ? !validTime(value) : !isoDate(value))
      ? time
        ? 'Informe um horário válido entre 00:00 e 23:59.'
        : 'Informe uma data válida no formato dd/mm/aaaa.'
      : ''
  useLayoutEffect(() => {
    if (cursor.current !== null && ref.current) {
      ref.current.setSelectionRange(cursor.current, cursor.current)
      cursor.current = null
    }
  })
  const change = (event: ChangeEvent<HTMLInputElement>) => {
    let raw = event.target.value
    let position = event.target.selectionStart ?? raw.length
    // Backspacing a separator also removes its preceding digit.
    if (
      ('inputType' in event.nativeEvent ? event.nativeEvent.inputType : '') ===
        'deleteContentBackward' &&
      mask(raw, time) === value &&
      position > 0
    ) {
      raw = raw.slice(0, position - 1) + raw.slice(position)
      position -= 1
    }
    const digitsBefore = raw.slice(0, position).replace(/\D/g, '').length
    const next = mask(raw, time)
    let caret = 0
    let digits = 0
    while (caret < next.length && digits < digitsBefore) {
      if (/\d/.test(next[caret])) digits++
      caret++
    }
    cursor.current = caret
    onChange(next)
  }
  return (
    <div className={fields.field}>
      <label className={fields.label} htmlFor={id}>
        {time ? 'Horário' : 'Data'}
      </label>
      <input
        ref={ref}
        id={id}
        className={fields.control}
        type="text"
        inputMode="numeric"
        placeholder={time ? 'HH:mm' : 'dd/mm/aaaa'}
        value={value}
        onChange={change}
        aria-invalid={error ? true : undefined}
        aria-describedby={`${id}-hint`}
      />
      <span id={`${id}-hint`} className={error ? fields.error : fields.meta}>
        {error ||
          (time ? 'Formato de 24 horas, exemplo: 19:30' : 'Dia/mês/ano')}
      </span>
    </div>
  )
}
function PortugueseCalendar({
  children,
  className,
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={className}
      role="dialog"
      aria-modal="true"
      aria-label="Escolher data"
    >
      {children}
    </div>
  )
}
export function DateField({ value, onChange }: Props) {
  const id = useId()
  const picker = useRef<DatePicker>(null)
  const cursor = useRef<number | null>(null)
  const [mobile, setMobile] = useState(
    () => window.matchMedia?.('(max-width: 600px)').matches ?? false
  )
  useEffect(() => {
    const query = window.matchMedia?.('(max-width: 600px)')
    if (!query) return
    const update = () => setMobile(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  useLayoutEffect(() => {
    if (
      cursor.current !== null &&
      picker.current?.input instanceof HTMLInputElement
    ) {
      picker.current.input.setSelectionRange(cursor.current, cursor.current)
      cursor.current = null
    }
  })
  const iso = isoDate(value)
  const [year, month, day] = iso.split('-').map(Number)
  const selected = iso ? new Date(year, month - 1, day) : null
  const display = brazilianDate(value)
  const error =
    value && !iso ? 'Informe uma data válida no formato dd/mm/aaaa.' : ''
  return (
    <div
      className={`${fields.field} ${styles.date}`}
      onKeyDownCapture={(event) => {
        if (event.key === 'Escape') {
          event.stopPropagation()
          picker.current?.setOpen(false)
          picker.current?.sendFocusBackToInput()
        }
      }}
    >
      <label className={fields.label} htmlFor={id}>
        Data
      </label>
      <div className={styles.input}>
        <DatePicker
          ref={picker}
          id={id}
          selected={selected}
          value={display}
          dateFormat="dd/MM/yyyy"
          dateFormatCalendar="LLLL yyyy"
          locale={ptBR}
          strictParsing
          withPortal={mobile}
          className={`${fields.control} ${styles.control}`}
          calendarClassName={styles.calendar}
          calendarContainer={PortugueseCalendar}
          customInput={<input inputMode="numeric" />}
          wrapperClassName={styles.wrapper}
          placeholderText="dd/mm/aaaa"
          autoComplete="off"
          ariaInvalid={error ? 'true' : undefined}
          ariaDescribedBy={`${id}-hint`}
          previousMonthAriaLabel="Mês anterior"
          nextMonthAriaLabel="Próximo mês"
          previousMonthButtonLabel="Mês anterior"
          nextMonthButtonLabel="Próximo mês"
          chooseDayAriaLabelPrefix="Escolher"
          monthAriaLabelPrefix="Mês"
          weekAriaLabelPrefix="Semana"
          onChange={(date: Date | null) =>
            onChange(
              date
                ? `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`
                : ''
            )
          }
          onChangeRaw={(event) => {
            if (!(event?.target instanceof HTMLInputElement)) return
            event.preventDefault()
            let raw = event.target.value
            let position = event.target.selectionStart ?? raw.length
            if (
              ('inputType' in event.nativeEvent
                ? event.nativeEvent.inputType
                : '') === 'deleteContentBackward' &&
              mask(raw, false) === display &&
              position > 0
            ) {
              raw = raw.slice(0, position - 1) + raw.slice(position)
              position--
            }
            const digitsBefore = raw
              .slice(0, position)
              .replace(/\D/g, '').length
            const next = mask(raw, false)
            let caret = 0
            let digits = 0
            while (caret < next.length && digits < digitsBefore) {
              if (/\d/.test(next[caret])) digits++
              caret++
            }
            cursor.current = caret
            onChange(next)
          }}
        />
        <button
          type="button"
          className={styles.trigger}
          aria-label="Abrir calendário"
          onClick={() => picker.current?.setOpen(true)}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 11h18" />
          </svg>
        </button>
      </div>
      <span id={`${id}-hint`} className={error ? fields.error : fields.meta}>
        {error || 'Dia/mês/ano'}
      </span>
    </div>
  )
}
export function TimeField(props: Props) {
  return <MaskedField {...props} time />
}
