import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import LinearRegressionTrainer from "@/components/interactive/linear-regression-trainer";
import VectorDotProduct from "@/components/interactive/vector-dot-product";
import MatrixTransform from "@/components/interactive/matrix-transform";
import DerivativeTangent from "@/components/interactive/derivative-tangent";
import GradientField from "@/components/interactive/gradient-field";
import NormalDistribution from "@/components/interactive/normal-distribution";
import SamplingDistribution from "@/components/interactive/sampling-distribution";
import LossCurveWithLR from "@/components/interactive/loss-curve-with-lr";
import MonteCarloPi from "@/components/interactive/monte-carlo-pi";
import BroadcastVisualizer from "@/components/interactive/broadcast-visualizer";
import AxisAggregation from "@/components/interactive/axis-aggregation";
import LocIlocSelector from "@/components/interactive/loc-iloc-selector";
import ProblemClassifier from "@/components/interactive/problem-classifier";
import DataLeakageDemo from "@/components/interactive/data-leakage-demo";
import SigmoidDecisionBoundary from "@/components/interactive/sigmoid-decision-boundary";
import LossLandscape from "@/components/interactive/loss-landscape";
import KMeansClusterer from "@/components/interactive/kmeans-clusterer";
import BiasVarianceTradeoff from "@/components/interactive/bias-variance-tradeoff";
import ActivationCompare from "@/components/interactive/activation-compare";
import XorNetwork from "@/components/interactive/xor-network";
import ComputationGraph from "@/components/interactive/computation-graph";
import OptimizerTrajectory from "@/components/interactive/optimizer-trajectory";
import TrainingDiagnosis from "@/components/interactive/training-diagnosis";
import TokenizationVisualizer from "@/components/interactive/tokenization-visualizer";
import EmbeddingSpace from "@/components/interactive/embedding-space";
import AttentionHeatmap from "@/components/interactive/attention-heatmap";
import SoftmaxScaling from "@/components/interactive/softmax-scaling";
import PositionalEncoding from "@/components/interactive/positional-encoding";
import SamplingVisualizer from "@/components/interactive/sampling-visualizer";
import PromptingInteraction from "@/components/interactive/prompting-interaction";
import StructuredOutputDemo from "@/components/interactive/structured-output-demo";
import ToolCallingFlow from "@/components/interactive/tool-calling-flow";
import CostLatencyCalculator from "@/components/interactive/cost-latency-calculator";
import ChunkingDemo from "@/components/interactive/chunking-demo";
import EmbeddingSimilarity from "@/components/interactive/embedding-similarity";
import HybridRetrievalDemo from "@/components/interactive/hybrid-retrieval-demo";
import RerankingDemo from "@/components/interactive/reranking-demo";
import AgentLoopDemo from "@/components/interactive/agent-loop-demo";
import PlanningDemo from "@/components/interactive/planning-demo";
import McpArchitecture from "@/components/interactive/mcp-architecture";
import ServingDemo from "@/components/interactive/serving-demo";
import QuantizationDemo from "@/components/interactive/quantization-demo";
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
