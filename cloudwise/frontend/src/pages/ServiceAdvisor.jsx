import Advisor from '../components/Advisor.jsx';
import { PageHeader } from '../components/UI.jsx';
import { useApp } from '../state/AppContext.jsx';
import { SERVICE_QUESTIONS, SERVICE_TABLE, SERVICE_MODELS, SERVICE_INFO, SERVICE_COMPARE_ROWS } from '../utils/recommendations.js';

export default function ServiceAdvisor() {
  const { serviceAnswers, setServiceAnswers } = useApp();
  return (<><PageHeader title="Service Model Advisor" subtitle="Answer six questions and get an IaaS, PaaS or SaaS recommendation from a rule-based scoring engine." />
    <Advisor questions={SERVICE_QUESTIONS} table={SERVICE_TABLE} models={SERVICE_MODELS} info={SERVICE_INFO} compareRows={SERVICE_COMPARE_ROWS} answers={serviceAnswers} setAnswers={setServiceAnswers} /></>);
}
