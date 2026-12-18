import examples from '../../node_modules/.practice/toolExamples.json'
import Workshop from './Workshop.mjs'

export default function ToolWorkshop({ route }) {
  return <Workshop route={route} example={examples[route]} />
}
