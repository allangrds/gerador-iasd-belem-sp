import { TextField } from '../../../components/Field'
import {
  EventsField,
  emptyEvent,
} from '../../../components/page-builder/EventsField'
import { ImageField } from '../../../components/page-builder/ImageField'
import { defineModel } from '../../../components/page-builder/types'
import type {
  FormProps,
  ModelProps,
} from '../../../components/page-builder/types'
import { Segmented } from '../../../components/Segmented'
import { joinParts, monthName } from '../../../lib/format'
import { ArtCanvas } from '../art/ArtCanvas'
import { photoDatesFits } from '../art/photoDates'
import type { PhotoDatesData } from '../types'
import styles from './Dates.module.css'

function Preview({ data }: ModelProps<PhotoDatesData>) {
  return <ArtCanvas type="photo-dates" data={data} />
}

function Form({ data, onChange }: FormProps<PhotoDatesData>) {
  return (
    <>
      <TextField
        label="Título da imagem"
        value={data.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <Segmented
        label="Lado das fotos"
        value={data.photoSide}
        onChange={(photoSide) => onChange({ photoSide })}
        options={[
          { value: 'left', label: 'Esquerda' },
          { value: 'right', label: 'Direita' },
        ]}
      />
      {data.photos.map((photo, index) => (
        <ImageField
          key={index}
          label={`Foto ${index + 1}`}
          value={photo}
          onChange={(image) =>
            onChange({
              photos:
                index === 0 ? [image, data.photos[1]] : [data.photos[0], image],
            })
          }
        />
      ))}
      <p className={styles.hint}>
        A quantidade de eventos depende do tamanho dos textos.
      </p>
      <EventsField
        events={data.events}
        descriptionMaxLength={null}
        onChange={(events) => onChange({ events })}
      />
    </>
  )
}

export const photoDates = defineModel<PhotoDatesData>({
  type: 'photo-dates',
  name: 'Datas com fotos',
  description: 'Eventos e 2 fotos laterais',
  defaults: () => ({
    title: monthName(new Date()),
    events: [emptyEvent],
    photos: [null, null],
    photoSide: 'right',
  }),
  sample: () => ({
    title: 'Novembro',
    events: [
      {
        date: '2026-11-14',
        hour: '17',
        minute: '',
        name: 'Sábado jovem',
        description: 'Encontro de jovens',
      },
    ],
    photos: [null, null],
    photoSide: 'right',
  }),
  summary: (data) =>
    joinParts([
      data.title,
      `${data.events.length} ${data.events.length === 1 ? 'evento' : 'eventos'}`,
    ]),
  validate: (data) => {
    const ctx = document.createElement('canvas').getContext('2d')
    return ctx && !photoDatesFits(ctx, data)
      ? 'O texto não cabe nesta imagem. Encurte o conteúdo ou crie outra imagem “Datas com fotos”.'
      : null
  },
  Preview,
  Form,
})
