import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import ActivationCompare from "@/components/interactive/activation-compare";
import AgentLoopDemo from "@/components/interactive/agent-loop-demo";
import AttentionHeatmap from "@/components/interactive/attention-heatmap";
import AxisAggregation from "@/components/interactive/axis-aggregation";
import BiasVarianceTradeoff from "@/components/interactive/bias-variance-tradeoff";
import BroadcastVisualizer from "@/components/interactive/broadcast-visualizer";
import ChunkingDemo from "@/components/interactive/chunking-demo";
import ComputationGraph from "@/components/interactive/computation-graph";
import CostLatencyCalculator from "@/components/interactive/cost-latency-calculator";
import DataLeakageDemo from "@/components/interactive/data-leakage-demo";
import DerivativeTangent from "@/components/interactive/derivative-tangent";
import EmbeddingSimilarity from "@/components/interactive/embedding-similarity";
import EmbeddingSpace from "@/components/interactive/embedding-space";
import GradientField from "@/components/interactive/gradient-field";
import HybridRetrievalDemo from "@/components/interactive/hybrid-retrieval-demo";
import KMeansClusterer from "@/components/interactive/kmeans-clusterer";
import LinearRegressionTrainer from "@/components/interactive/linear-regression-trainer";
import LocIlocSelector from "@/components/interactive/loc-iloc-selector";
import LossCurveWithLR from "@/components/interactive/loss-curve-with-lr";
import LossLandscape from "@/components/interactive/loss-landscape";
import MatrixTransform from "@/components/interactive/matrix-transform";
import McpArchitecture from "@/components/interactive/mcp-architecture";
import MonteCarloPi from "@/components/interactive/monte-carlo-pi";
import NormalDistribution from "@/components/interactive/normal-distribution";
import OptimizerTrajectory from "@/components/interactive/optimizer-trajectory";
import PlanningDemo from "@/components/interactive/planning-demo";
import PositionalEncoding from "@/components/interactive/positional-encoding";
import ProblemClassifier from "@/components/interactive/problem-classifier";
import PromptingInteraction from "@/components/interactive/prompting-interaction";
import QuantizationDemo from "@/components/interactive/quantization-demo";
import RerankingDemo from "@/components/interactive/reranking-demo";
import SamplingDistribution from "@/components/interactive/sampling-distribution";
import SamplingVisualizer from "@/components/interactive/sampling-visualizer";
import ServingDemo from "@/components/interactive/serving-demo";
import SigmoidDecisionBoundary from "@/components/interactive/sigmoid-decision-boundary";
import SoftmaxScaling from "@/components/interactive/softmax-scaling";
import StructuredOutputDemo from "@/components/interactive/structured-output-demo";
import TokenizationVisualizer from "@/components/interactive/tokenization-visualizer";
import ToolCallingFlow from "@/components/interactive/tool-calling-flow";
import TrainingDiagnosis from "@/components/interactive/training-diagnosis";
import VectorDotProduct from "@/components/interactive/vector-dot-product";
import XorNetwork from "@/components/interactive/xor-network";
import LearningMap from "@/components/learning-map";

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    LinearRegressionTrainer,
    VectorDotProduct,
    MatrixTransform,
    DerivativeTangent,
    GradientField,
    NormalDistribution,
    SamplingDistribution,
    LossCurveWithLR,
    MonteCarloPi,
    BroadcastVisualizer,
    AxisAggregation,
    LocIlocSelector,
    ProblemClassifier,
    DataLeakageDemo,
    SigmoidDecisionBoundary,
    LossLandscape,
    KMeansClusterer,
    BiasVarianceTradeoff,
    ActivationCompare,
    XorNetwork,
    ComputationGraph,
    OptimizerTrajectory,
    TrainingDiagnosis,
    TokenizationVisualizer,
    EmbeddingSpace,
    AttentionHeatmap,
    SoftmaxScaling,
    PositionalEncoding,
    SamplingVisualizer,
    PromptingInteraction,
    StructuredOutputDemo,
    ToolCallingFlow,
    CostLatencyCalculator,
    ChunkingDemo,
    EmbeddingSimilarity,
    HybridRetrievalDemo,
    RerankingDemo,
    AgentLoopDemo,
    PlanningDemo,
    McpArchitecture,
    ServingDemo,
    QuantizationDemo,
    LearningMap,
    ...components,
  } satisfies MDXComponents;
}

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
