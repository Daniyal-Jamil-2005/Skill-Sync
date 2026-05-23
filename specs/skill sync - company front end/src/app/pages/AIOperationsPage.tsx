import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { mockAIAssignments } from "../lib/mockData";
import { Robot, Target, Lightning, TrendUp, CheckCircle, Clock } from "@phosphor-icons/react";

export function AIOperationsPage() {
  return (
    <div className="p-8 bg-white">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
          <Robot size={36} weight="bold" className="text-black" />
          AI Operations
        </h1>
        <p className="text-gray-600 font-medium">
          Bedrock Agent logs, feasibility scores, and autonomous assignment analytics
        </p>
      </div>

      {/* AI Metrics - Bold Black and White */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="border-2 border-black">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-black">Total AI Assignments</CardDescription>
            <CardTitle className="text-3xl font-bold text-black">{mockAIAssignments.length}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 font-bold">Last 7 days</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-black">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-black">Avg Feasibility Score</CardDescription>
            <CardTitle className="text-3xl font-bold text-black">
              {Math.round(mockAIAssignments.reduce((sum, a) => sum + a.feasibilityScore, 0) / mockAIAssignments.length)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 font-bold">Out of 100</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-black">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-black">Avg Skill Match</CardDescription>
            <CardTitle className="text-3xl font-bold text-black">
              {Math.round(mockAIAssignments.reduce((sum, a) => sum + a.skillMatch, 0) / mockAIAssignments.length)}%
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 font-bold">Quality metric</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-black">
          <CardHeader className="pb-3">
            <CardDescription className="text-xs uppercase font-bold tracking-wider text-black">Success Rate</CardDescription>
            <CardTitle className="text-3xl font-bold text-black">98%</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-gray-600 font-bold">Tasks completed on time</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent AI Assignments */}
      <Card className="mb-8 border-2 border-black">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-bold">
            <CheckCircle className="text-black" size={24} weight="bold" />
            Recent AI Assignments
          </CardTitle>
          <CardDescription className="font-medium">
            Latest autonomous task assignments by the Bedrock AI Agent
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockAIAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="border-2 border-black rounded-lg p-6 hover:bg-gray-50 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-lg">{assignment.taskTitle}</h3>
                      <Badge className="bg-black text-white border-2 border-black font-bold">
                        AI ASSIGNED
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 flex items-center gap-2 font-medium">
                      <Clock size={14} weight="bold" />
                      Assigned to <span className="font-bold text-black">{assignment.employeeName}</span> on{" "}
                      {assignment.assignedAt.toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-600 mb-1 font-bold uppercase tracking-wider">Feasibility Score</p>
                    <p className="text-3xl font-bold text-black">{assignment.feasibilityScore}</p>
                  </div>
                </div>

                {/* Reasoning */}
                <div className="bg-gray-100 rounded-lg p-4 mb-4 border-2 border-gray-200">
                  <p className="text-xs font-bold text-black uppercase mb-2 tracking-wider">AI Reasoning</p>
                  <p className="text-sm text-black font-medium">{assignment.reasoning}</p>
                </div>

                {/* Score Breakdown - Bold Black and White with Color Accents */}
                <div className="grid grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Target size={18} weight="bold" className="text-black" />
                      <span className="text-xs font-bold text-black uppercase tracking-wider">Skill Match</span>
                    </div>
                    <Progress value={assignment.skillMatch} className="mb-1 bg-gray-200 [&>div]:bg-green-500" />
                    <p className="text-sm font-bold text-black">{assignment.skillMatch}%</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Lightning size={18} weight="bold" className="text-black" />
                      <span className="text-xs font-bold text-black uppercase tracking-wider">Workload Impact</span>
                    </div>
                    <Progress value={assignment.workloadImpact} className="mb-1 bg-gray-200 [&>div]:bg-green-500" />
                    <p className="text-sm font-bold text-black">{assignment.workloadImpact}%</p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <TrendUp size={18} weight="bold" className="text-black" />
                      <span className="text-xs font-bold text-black uppercase tracking-wider">Growth Potential</span>
                    </div>
                    <Progress value={assignment.growthPotential} className="mb-1 bg-gray-200 [&>div]:bg-blue-500" />
                    <p className="text-sm font-bold text-black">{assignment.growthPotential}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Agent Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-2 border-black">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-black font-bold">
              <CheckCircle size={24} weight="bold" />
              Agent Health Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Connection to Bedrock</span>
              <Badge className="bg-black text-white font-bold">ACTIVE</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Last Assignment</span>
              <span className="text-sm text-gray-600 font-bold">2 minutes ago</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Tasks in Queue</span>
              <span className="text-sm font-bold text-black">7</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold">Avg Response Time</span>
              <span className="text-sm text-gray-600 font-bold">1.2 seconds</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 border-black">
          <CardHeader>
            <CardTitle className="font-bold">Assignment Algorithm</CardTitle>
            <CardDescription className="font-medium">How the AI evaluates and assigns tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <p className="font-bold text-sm">Skill Analysis</p>
                <p className="text-xs text-gray-600 font-medium">Matches required skills with employee expertise</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <p className="font-bold text-sm">Workload Balancing</p>
                <p className="text-xs text-gray-600 font-medium">Evaluates current capacity and prevents overload</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <p className="font-bold text-sm">Growth Optimization</p>
                <p className="text-xs text-gray-600 font-medium">Considers learning opportunities and skill development</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-black text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                4
              </div>
              <div>
                <p className="font-bold text-sm">Performance History</p>
                <p className="text-xs text-gray-600 font-medium">Analyzes past task completion rates and quality</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
