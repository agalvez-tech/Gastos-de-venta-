import React, { useState } from 'react'

const ORANGE = '#CF731B'
const BLACK = '#111111'

const fmt = (n) => {
  const num = Number(n) || 0
  return num.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'
}

const todayStr = () => {
  const d = new Date()
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })
}

const initialForm = {
  direccion: '',
  precioVenta: '',
  plusvaliaMunicipal: '',
  tipoGanancia: 'ganancia',
  gananciaPatrimonial: '',
  sinHipoteca: false,
  gastosCancelacionHipoteca: '',
  gastosCancelacionRegistral: '',
  gastosNotariaVendedor: '',
  honorariosAgenciaBase: '',
  cee: '',
}

function Field({ label, help, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: BLACK, marginBottom: 6, letterSpacing: 0.2 }}>
        {label}
      </label>
      {children}
      {help && <div style={{ fontSize: 12, color: '#777', marginTop: 5, lineHeight: 1.4 }}>{help}</div>}
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  fontSize: 15,
  fontFamily: 'Montserrat, sans-serif',
  border: '1.5px solid #ddd',
  borderRadius: 8,
  outline: 'none',
  color: BLACK,
  background: '#fff',
}

function MoneyInput({ value, onChange, disabled }) {
  return (
    <div style={{ position: 'relative' }}>
      <input
        type="number"
        step="0.01"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="0,00"
        style={{ ...inputStyle, paddingRight: 36, background: disabled ? '#f1f1f1' : '#fff', color: disabled ? '#aaa' : BLACK }}
        onFocus={(e) => (e.target.style.borderColor = ORANGE)}
        onBlur={(e) => (e.target.style.borderColor = '#ddd')}
      />
      <span style={{ position: 'absolute', right: 14, top: 11, color: '#999', fontSize: 14, fontWeight: 600 }}>€</span>
    </div>
  )
}

export default function App() {
  const [form, setForm] = useState(initialForm)
  const [descargando, setDescargando] = useState(false)

  const set = (key) => (val) => setForm((f) => ({ ...f, [key]: val }))

  const honorariosBase = Number(form.honorariosAgenciaBase) || 0
  const honorariosIVA = honorariosBase * 0.21
  const honorariosTotal = honorariosBase + honorariosIVA

  const cancelacionHipoteca = form.sinHipoteca ? 0 : (Number(form.gastosCancelacionHipoteca) || 0)
  const cancelacionRegistral = Number(form.gastosCancelacionRegistral) || 0
  const notariaVendedor = Number(form.gastosNotariaVendedor) || 0
  const plusvalia = Number(form.plusvaliaMunicipal) || 0
  const cee = Number(form.cee) || 0
  const precioVenta = Number(form.precioVenta) || 0

  const totalGastos = plusvalia + cancelacionHipoteca + cancelacionRegistral + notariaVendedor + honorariosTotal + cee
  const netoEstimado = precioVenta - totalGastos

  const camposCompletos = form.precioVenta !== ''

  const descargarPDF = async () => {
    setDescargando(true)
    try {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ unit: 'pt', format: 'a4' })
      const pageW = doc.internal.pageSize.getWidth()
      const pageH = doc.internal.pageSize.getHeight()
      const marginX = 48
      let y = 0

      const drawHeader = () => {
        doc.setFillColor(17, 17, 17)
        doc.rect(0, 0, pageW, 86, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(17)
        doc.text('RK PALANCA FONTESTAD', marginX, 38)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9.5)
        doc.setTextColor(207, 115, 27)
        doc.text("by Realmark Inmobiliaria", marginX, 54)
        doc.setTextColor(220, 220, 220)
        doc.setFontSize(9)
        doc.text("L'Horta Nord · Valencia · Desde 1976", marginX, 70)

        doc.setTextColor(255, 255, 255)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11)
        doc.text('GASTOS DE VENTA', pageW - marginX, 38, { align: 'right' })
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.setTextColor(200, 200, 200)
        doc.text(todayStr(), pageW - marginX, 54, { align: 'right' })

        y = 86
        doc.setDrawColor(207, 115, 27)
        doc.setLineWidth(2.5)
        doc.line(0, y, pageW, y)
        y += 36
      }

      const drawFooter = () => {
        doc.setDrawColor(230, 230, 230)
        doc.setLineWidth(0.7)
        doc.line(marginX, pageH - 46, pageW - marginX, pageH - 46)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(8)
        doc.setTextColor(150, 150, 150)
        doc.text('RK Palanca Fontestad — Documento informativo y orientativo. Sujeto a verificación notarial y fiscal final.', marginX, pageH - 32)
        doc.text('rkpalancafontestad.com', pageW - marginX, pageH - 32, { align: 'right' })
      }

      const sectionTitle = (text) => {
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(11.5)
        doc.setTextColor(207, 115, 27)
        doc.text(text.toUpperCase(), marginX, y)
        y += 8
        doc.setDrawColor(230, 230, 230)
        doc.setLineWidth(0.7)
        doc.line(marginX, y, pageW - marginX, y)
        y += 20
      }

      const row = (label, value, opts = {}) => {
        if (y > pageH - 110) {
          drawFooter()
          doc.addPage()
          drawHeader()
        }
        doc.setFont('helvetica', opts.bold ? 'bold' : 'normal')
        doc.setFontSize(opts.bold ? 11 : 10.5)
        doc.setTextColor(opts.bold ? 17 : 60, opts.bold ? 17 : 60, opts.bold ? 17 : 60)
        doc.text(label, marginX, y)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(17, 17, 17)
        doc.text(value, pageW - marginX, y, { align: 'right' })
        y += opts.bold ? 22 : 19
      }

      const subRow = (label, value) => {
        doc.setFont('helvetica', 'italic')
        doc.setFontSize(9)
        doc.setTextColor(140, 140, 140)
        doc.text(label, marginX + 14, y)
        doc.text(value, pageW - marginX, y, { align: 'right' })
        y += 16
      }

      drawHeader()

      sectionTitle('Datos de la operación')
      if (form.direccion) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10.5)
        doc.setTextColor(60, 60, 60)
        doc.text('Inmueble:', marginX, y)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(17, 17, 17)
        const lines = doc.splitTextToSize(form.direccion, pageW - marginX * 2 - 70)
        doc.text(lines, marginX + 70, y)
        y += lines.length * 14 + 8
      }
      row('Precio de venta', fmt(precioVenta), { bold: true })
      y += 6

      sectionTitle('Fiscalidad de la venta')
      row('Plusvalía municipal (IIVTNU)', fmt(plusvalia))
      row(form.tipoGanancia === 'perdida' ? 'Pérdida patrimonial' : 'Ganancia patrimonial', fmt(Number(form.gananciaPatrimonial) || 0))
      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.5)
      doc.setTextColor(150, 150, 150)
      doc.text('La ganancia o pérdida patrimonial tributa en el IRPF del vendedor; no se incluye en el total de gastos.', marginX, y)
      y += 22

      sectionTitle('Gastos de cancelación')
      row('Cancelación de hipoteca', form.sinHipoteca ? 'No aplica (sin hipoteca)' : fmt(cancelacionHipoteca))
      row('Cancelación registral (notaría, registro y gestoría)', fmt(cancelacionRegistral))
      y += 6

      sectionTitle('Notaría y honorarios')
      row('Notaría del vendedor', fmt(notariaVendedor))
      row('Honorarios agencia inmobiliaria (base)', fmt(honorariosBase))
      subRow('+ IVA (21%)', fmt(honorariosIVA))
      row('Honorarios agencia — total', fmt(honorariosTotal), { bold: true })
      y += 6

      sectionTitle('Otros gastos')
      row('Certificado de Eficiencia Energética (CEE)', fmt(cee))
      y += 10

      if (y > pageH - 150) {
        drawFooter()
        doc.addPage()
        drawHeader()
      }
      doc.setFillColor(247, 240, 230)
      doc.roundedRect(marginX, y - 18, pageW - marginX * 2, 40, 4, 4, 'F')
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(12)
      doc.setTextColor(17, 17, 17)
      doc.text('TOTAL GASTOS DE VENTA', marginX + 14, y + 6)
      doc.setTextColor(207, 115, 27)
      doc.text(fmt(totalGastos), pageW - marginX - 14, y + 6, { align: 'right' })
      y += 46

      doc.setFillColor(17, 17, 17)
      doc.roundedRect(marginX, y - 18, pageW - marginX * 2, 40, 4, 4, 'F')
      doc.setTextColor(255, 255, 255)
      doc.text('NETO ESTIMADO PARA EL VENDEDOR', marginX + 14, y + 6)
      doc.text(fmt(netoEstimado), pageW - marginX - 14, y + 6, { align: 'right' })
      y += 50

      doc.setFont('helvetica', 'italic')
      doc.setFontSize(8.5)
      doc.setTextColor(150, 150, 150)
      const nota = doc.splitTextToSize(
        'El neto estimado no incluye la ganancia o pérdida patrimonial (IRPF), que se liquida de forma separada en la declaración de la renta del vendedor. Cifras orientativas a confirmar en notaría.',
        pageW - marginX * 2
      )
      doc.text(nota, marginX, y)

      drawFooter()
      doc.save('Gastos_Venta_RK_Palanca_Fontestad.pdf')
    } finally {
      setDescargando(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f4f4f5' }}>
      <div style={{ background: BLACK, padding: '28px 24px', textAlign: 'center' }}>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 22, letterSpacing: 0.5 }}>RK PALANCA FONTESTAD</div>
        <div style={{ color: ORANGE, fontSize: 12.5, fontWeight: 600, marginTop: 4 }}>by Realmark Inmobiliaria</div>
        <div style={{ color: '#bbb', fontSize: 12, marginTop: 10 }}>Gastos de venta de la propiedad</div>
      </div>

      <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 20px 60px' }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '28px 26px', boxShadow: '0 2px 14px rgba(0,0,0,0.06)' }}>

          <Field label="Dirección / referencia del inmueble (opcional)">
            <input
              type="text"
              value={form.direccion}
              onChange={(e) => set('direccion')(e.target.value)}
              placeholder="Ej. Calle Mayor 12, Foios"
              style={inputStyle}
              onFocus={(e) => (e.target.style.borderColor = ORANGE)}
              onBlur={(e) => (e.target.style.borderColor = '#ddd')}
            />
          </Field>

          <div style={{ height: 1, background: '#eee', margin: '4px 0 20px' }} />

          <Field label="Precio de venta">
            <MoneyInput value={form.precioVenta} onChange={set('precioVenta')} />
          </Field>

          <Field label="Plusvalía municipal (IIVTNU)">
            <MoneyInput value={form.plusvaliaMunicipal} onChange={set('plusvaliaMunicipal')} />
          </Field>

          <Field label="Ganancia o pérdida patrimonial">
            <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              {['ganancia', 'perdida'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => set('tipoGanancia')(t)}
                  style={{
                    flex: 1,
                    padding: '9px 0',
                    borderRadius: 7,
                    border: `1.5px solid ${form.tipoGanancia === t ? ORANGE : '#ddd'}`,
                    background: form.tipoGanancia === t ? ORANGE : '#fff',
                    color: form.tipoGanancia === t ? '#fff' : '#555',
                    fontWeight: 600,
                    fontSize: 13,
                    cursor: 'pointer',
                    fontFamily: 'Montserrat, sans-serif',
                  }}
                >
                  {t === 'ganancia' ? 'Ganancia' : 'Pérdida'}
                </button>
              ))}
            </div>
            <MoneyInput value={form.gananciaPatrimonial} onChange={set('gananciaPatrimonial')} />
          </Field>

          <div style={{ height: 1, background: '#eee', margin: '12px 0 20px' }} />

          <Field label="Gastos cancelación hipoteca">
            <label style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8, fontSize: 12.5, color: '#666', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={form.sinHipoteca}
                onChange={(e) => setForm((f) => ({ ...f, sinHipoteca: e.target.checked }))}
              />
              No aplica (vivienda sin hipoteca)
            </label>
            <MoneyInput value={form.gastosCancelacionHipoteca} onChange={set('gastosCancelacionHipoteca')} disabled={form.sinHipoteca} />
          </Field>

          <Field label="Gastos cancelación registral" help="Notaría, registro y gestoría de la cancelación.">
            <MoneyInput value={form.gastosCancelacionRegistral} onChange={set('gastosCancelacionRegistral')} />
          </Field>

          <Field label="Gastos de notaría del vendedor">
            <MoneyInput value={form.gastosNotariaVendedor} onChange={set('gastosNotariaVendedor')} />
          </Field>

          <Field
            label="Honorarios agencia inmobiliaria"
            help={`Introduce la base imponible. El IVA (21%) se añade automáticamente en el documento. Total con IVA: ${fmt(honorariosTotal)}`}
          >
            <MoneyInput value={form.honorariosAgenciaBase} onChange={set('honorariosAgenciaBase')} />
          </Field>

          <Field label="CEE (Certificado de Eficiencia Energética)">
            <MoneyInput value={form.cee} onChange={set('cee')} />
          </Field>

          <button
            onClick={descargarPDF}
            disabled={!camposCompletos || descargando}
            style={{
              width: '100%',
              marginTop: 12,
              padding: '14px 0',
              background: camposCompletos ? ORANGE : '#e8c8a8',
              color: '#fff',
              border: 'none',
              borderRadius: 9,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 0.3,
              cursor: camposCompletos && !descargando ? 'pointer' : 'not-allowed',
              fontFamily: 'Montserrat, sans-serif',
            }}
          >
            {descargando ? 'Generando PDF…' : 'Descargar documento de gastos (.pdf)'}
          </button>
          {!camposCompletos && (
            <div style={{ textAlign: 'center', fontSize: 12, color: '#999', marginTop: 8 }}>
              Introduce al menos el precio de venta para poder descargar.
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', fontSize: 11.5, color: '#999', marginTop: 18 }}>
          Documento orientativo. Las cifras finales se confirman en notaría.
        </div>
      </div>
    </div>
  )
}
