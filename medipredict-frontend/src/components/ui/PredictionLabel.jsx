import { Cpu, FlaskConical } from 'lucide-react'
import { PREDICTION_MODE } from '../../services/predictionService'
import Badge from './Badge'

// Says where the risk results come from. With the mock service it is clearly
// marked as a demonstration; with the Flask API it names the model.
export default function PredictionLabel() {
  return PREDICTION_MODE === 'mock' ? (
    <Badge tone="info" icon={FlaskConical} wrap>
      Demonstration results · mock prediction service
    </Badge>
  ) : (
    <Badge tone="info" icon={Cpu}>
      Powered by Logistic Regression
    </Badge>
  )
}
