import Advisor from '../components/Advisor.jsx';
import { PageHeader } from '../components/UI.jsx';
import { useApp } from '../state/AppContext.jsx';
import { DEPLOY_QUESTIONS, DEPLOY_TABLE, DEPLOY_MODELS, DEPLOY_INFO, DEPLOY_COMPARE_ROWS } from '../utils/recommendations.js';

export default function DeploymentAdvisor() {
  const { deployAnswers, setDeployAnswers } = useApp();
  return (<><PageHeader title="Deployment Model Advisor" subtitle="Choose between Public, Private, Hybrid and Community cloud based on data, security, cost and sharing needs." />
    <Advisor questions={DEPLOY_QUESTIONS} table={DEPLOY_TABLE} models={DEPLOY_MODELS} info={DEPLOY_INFO} compareRows={DEPLOY_COMPARE_ROWS} answers={deployAnswers} setAnswers={setDeployAnswers} /></>);
}
