import {
  Defs,
  Image,
  LinearGradient,
  Rect,
  Stop,
  Svg,
  Text,
  View,
} from '@react-pdf/renderer'
import { titleSize } from '../../../lib/format'
import { serviceTag, serviceWhen } from '../service'
import type { ServiceData } from '../types'
import { churchLogoWhite } from './assets'
import { Icon, PdfPage, base, colors, cq, tracking } from './styles'

const CALENDAR =
  'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z M3 10h18 M8 3v4 M16 3v4'

export function ServicePdf({ data }: { data: ServiceData }) {
  const when = serviceWhen(data)

  return (
    <PdfPage style={base.dark}>
      {data.image && (
        <Image src={data.image.src} style={[base.fill, base.photo]} />
      )}
      <Svg viewBox="0 0 540 960" style={base.fill}>
        <Defs>
          <LinearGradient id="service-shade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.ink} stopOpacity={0.35} />
            <Stop offset="0.3" stopColor={colors.ink} stopOpacity={0.1} />
            <Stop offset="0.66" stopColor={colors.ink} stopOpacity={0.92} />
            <Stop offset="1" stopColor={colors.ink} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="540" height="960" fill="url(#service-shade)" />
      </Svg>
      {!data.image && (
        <Image
          src={churchLogoWhite}
          style={{
            position: 'absolute',
            top: cq(30),
            left: 0,
            right: 0,
            height: cq(32),
            objectFit: 'contain',
          }}
        />
      )}
      <View
        style={{
          position: 'absolute',
          left: cq(8),
          right: cq(8),
          bottom: cq(14),
          gap: cq(4.5),
        }}
      >
        <Text
          style={{
            alignSelf: 'flex-start',
            marginLeft: -cq(8),
            paddingVertical: cq(2.2),
            paddingLeft: cq(8),
            paddingRight: cq(6),
            backgroundColor: colors.gold,
            color: colors.ink,
            fontSize: cq(3.4),
            fontWeight: 700,
            letterSpacing: tracking(cq(3.4), 0.2),
            textTransform: 'uppercase',
          }}
        >
          {serviceTag(data.day)}
        </Text>
        <Text
          style={[
            base.title,
            { fontSize: cq(titleSize(data.message, 12)), lineHeight: 0.98 },
          ]}
        >
          {data.message}
        </Text>
        {data.preacher && (
          <Text
            style={{ color: colors.gold, fontSize: cq(5.6), fontWeight: 700 }}
          >
            {data.preacher}
          </Text>
        )}
        {when && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: cq(3),
              paddingTop: cq(4),
              borderTopWidth: cq(0.3),
              borderTopColor: colors.inkSoft,
            }}
          >
            <Icon d={CALENDAR} size={cq(5.4)} color={colors.gold} />
            <Text style={{ color: colors.paper, fontSize: cq(4.2) }}>
              {when}
            </Text>
          </View>
        )}
      </View>
    </PdfPage>
  )
}
