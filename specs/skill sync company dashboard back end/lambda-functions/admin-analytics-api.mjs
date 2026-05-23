import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

// Extract company_id from JWT claims
function getCompanyIdFromToken(event) {
    try {
        console.log('Request context:', JSON.stringify(event.requestContext, null, 2));
        
        if (!event.requestContext || !event.requestContext.authorizer) {
            console.error('No authorizer found in request context');
            return null;
        }
        
        const claims = event.requestContext.authorizer.claims;
        console.log('JWT Claims:', JSON.stringify(claims, null, 2));
        
        const companyId = claims['custom:company_id'];
        console.log('Extracted company_id:', companyId);
        
        return companyId;
    } catch (error) {
        console.error('Error extracting company_id:', error);
        return null;
    }
}

// CORS headers
const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token',
    'Access-Control-Allow-Methods': 'GET,OPTIONS'
};

export const handler = async (event) => {
    console.log('Event:', JSON.stringify(event, null, 2));
    
    const httpMethod = event.httpMethod;
    const path = event.path;
    
    // Handle OPTIONS for CORS
    if (httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'OK' })
        };
    }
    
    // Extract company_id from JWT
    const companyId = getCompanyIdFromToken(event);
    if (!companyId) {
        return {
            statusCode: 401,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'UNAUTHORIZED',
                    message: 'Invalid or missing authentication token'
                }
            })
        };
    }
    
    try {
        // Route to appropriate handler
        if (httpMethod === 'GET' && path === '/admin/analytics/overview') {
            return await getOverviewAnalytics(companyId);
        } else if (httpMethod === 'GET' && path === '/admin/analytics/tasks') {
            return await getTaskAnalytics(companyId);
        } else if (httpMethod === 'GET' && path === '/admin/analytics/employees') {
            return await getEmployeeAnalytics(companyId);
        } else if (httpMethod === 'GET' && path === '/admin/analytics/skills') {
            return await getSkillAnalytics(companyId);
        } else if (httpMethod === 'GET' && path === '/admin/analytics/ai') {
            return await getAIAnalytics(companyId);
        } else {
            return {
                statusCode: 404,
                headers: corsHeaders,
                body: JSON.stringify({
                    success: false,
                    error: {
                        code: 'NOT_FOUND',
                        message: 'Endpoint not found'
                    }
                })
            };
        }
    } catch (error) {
        console.error('Error:', error);
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({
                success: false,
                error: {
                    code: 'INTERNAL_ERROR',
                    message: 'An error occurred processing your request'
                }
            })
        };
    }
};

// GET /admin/analytics/overview - Dashboard overview statistics
async function getOverviewAnalytics(companyId) {
    console.log('Fetching overview analytics for company:', companyId);
    
    // Fetch all employees for this company using Query with company_id-index
    const employeesParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        FilterExpression: '#role = :role',
        ExpressionAttributeNames: {
            '#role': 'role'
        },
        ExpressionAttributeValues: {
            ':companyId': companyId,
            ':role': 'employee'
        }
    };
    
    const employeesResult = await docClient.send(new QueryCommand(employeesParams));
    const employees = employeesResult.Items || [];
    
    // Fetch all tasks for this company using Query with company_id-index
    const tasksParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        ExpressionAttributeValues: {
            ':companyId': companyId
        }
    };
    
    const tasksResult = await docClient.send(new QueryCommand(tasksParams));
    const tasks = tasksResult.Items || [];
    
    // Calculate metrics
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // Employee metrics
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.status === 'active').length;
    
    // Task metrics
    const totalTasks = tasks.length;
    const openTasks = tasks.filter(t => t.status === 'open').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    
    // Tasks completed this month
    const tasksCompletedThisMonth = tasks.filter(t => 
        t.status === 'completed' && 
        t.completed_at && 
        new Date(t.completed_at) >= startOfMonth
    ).length;
    
    // Market status breakdown
    const tasksInMarket = tasks.filter(t => t.market_status === 'in-market').length;
    const tasksClaimed = tasks.filter(t => t.assignment_type === 'self-claimed').length;
    const tasksAIAssigned = tasks.filter(t => t.assignment_type === 'ai-assigned').length;
    const tasksManuallyAssigned = tasks.filter(t => t.assignment_type === 'manual').length;
    
    // At-risk tasks (open tasks with due date within 48 hours or past due)
    const twoDaysFromNow = new Date(now.getTime() + 48 * 60 * 60 * 1000);
    const atRiskTasks = tasks.filter(t => 
        t.status === 'open' && 
        t.due_date && 
        new Date(t.due_date) <= twoDaysFromNow
    ).length;
    
    // Calculate average completion time (in hours)
    const completedTasksWithTime = tasks.filter(t => 
        t.status === 'completed' && 
        t.created_at && 
        t.completed_at
    );
    
    let avgCompletionTime = 0;
    if (completedTasksWithTime.length > 0) {
        const totalCompletionTime = completedTasksWithTime.reduce((sum, task) => {
            const created = new Date(task.created_at);
            const completed = new Date(task.completed_at);
            const hours = (completed - created) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        avgCompletionTime = Math.round(totalCompletionTime / completedTasksWithTime.length);
    }
    
    // Calculate workforce utilization
    // Utilization = (Active tasks / Total active employees) * 100
    let workforceUtilization = 0;
    if (activeEmployees > 0) {
        const activeTasks = openTasks + inProgressTasks;
        workforceUtilization = Math.min(100, Math.round((activeTasks / activeEmployees) * 100));
    }
    
    // Skill coverage - percentage of employees with official skills
    const employeesWithSkills = employees.filter(e => 
        e.official_skills && e.official_skills.length > 0
    ).length;
    const skillCoverage = totalEmployees > 0 
        ? Math.round((employeesWithSkills / totalEmployees) * 100) 
        : 0;
    
    // AI insights
    const tasksWithFeasibilityScore = tasks.filter(t => t.feasibility_score !== null).length;
    const avgFeasibilityScore = tasksWithFeasibilityScore > 0
        ? tasks
            .filter(t => t.feasibility_score !== null)
            .reduce((sum, t) => sum + t.feasibility_score, 0) / tasksWithFeasibilityScore
        : 0;
    
    // Recent activity (last 10 events)
    const recentActivity = [];
    
    // Add task events
    tasks
        .filter(t => t.created_at)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .forEach(task => {
            recentActivity.push({
                type: 'task_created',
                timestamp: task.created_at,
                description: `Task "${task.title}" created`,
                priority: task.priority,
                taskId: task.id
            });
        });
    
    // Add employee events
    employees
        .filter(e => e.created_at)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5)
        .forEach(emp => {
            recentActivity.push({
                type: 'employee_added',
                timestamp: emp.created_at,
                description: `${emp.first_name} ${emp.last_name} joined the team`,
                employeeId: emp.id
            });
        });
    
    // Sort by timestamp and take top 10
    recentActivity.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const topRecentActivity = recentActivity.slice(0, 10);
    
    // Priority distribution
    const priorityDistribution = {
        low: tasks.filter(t => t.priority === 'low').length,
        medium: tasks.filter(t => t.priority === 'medium').length,
        high: tasks.filter(t => t.priority === 'high').length,
        critical: tasks.filter(t => t.priority === 'critical').length
    };
    
    // Department distribution
    const departmentDistribution = {};
    employees.forEach(emp => {
        const dept = emp.department || 'Unassigned';
        departmentDistribution[dept] = (departmentDistribution[dept] || 0) + 1;
    });
    
    const analytics = {
        // Core metrics
        totalEmployees,
        activeEmployees,
        totalTasks,
        openTasks,
        inProgressTasks,
        completedTasks,
        tasksCompletedThisMonth,
        
        // Market metrics
        tasksInMarket,
        tasksClaimed,
        tasksAIAssigned,
        tasksManuallyAssigned,
        
        // Health metrics
        atRiskTasks,
        avgCompletionTime,
        workforceUtilization,
        skillCoverage,
        
        // AI metrics
        tasksWithFeasibilityScore,
        avgFeasibilityScore: Math.round(avgFeasibilityScore * 100) / 100,
        
        // Distributions
        priorityDistribution,
        departmentDistribution,
        
        // Activity
        recentActivity: topRecentActivity,
        
        // Timestamp
        generatedAt: new Date().toISOString()
    };
    
    console.log('Analytics calculated:', JSON.stringify(analytics, null, 2));
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: analytics
        })
    };
}

// GET /admin/analytics/tasks - Detailed task analytics
async function getTaskAnalytics(companyId) {
    const tasksParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        ExpressionAttributeValues: {
            ':companyId': companyId
        }
    };
    
    const tasksResult = await docClient.send(new QueryCommand(tasksParams));
    const tasks = tasksResult.Items || [];
    
    // Calculate task-specific metrics
    const now = new Date();
    
    // Task completion trend (last 30 days)
    const completionTrend = [];
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const completed = tasks.filter(t => 
            t.completed_at && 
            t.completed_at.startsWith(dateStr)
        ).length;
        completionTrend.push({ date: dateStr, completed });
    }
    
    // Task creation trend (last 30 days)
    const creationTrend = [];
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dateStr = date.toISOString().split('T')[0];
        const created = tasks.filter(t => 
            t.created_at && 
            t.created_at.startsWith(dateStr)
        ).length;
        creationTrend.push({ date: dateStr, created });
    }
    
    // Average time in market before claim/assignment
    const claimedTasks = tasks.filter(t => t.claimed_at && t.market_posted_at);
    let avgTimeInMarket = 0;
    if (claimedTasks.length > 0) {
        const totalMarketTime = claimedTasks.reduce((sum, task) => {
            const posted = new Date(task.market_posted_at);
            const claimed = new Date(task.claimed_at);
            const hours = (claimed - posted) / (1000 * 60 * 60);
            return sum + hours;
        }, 0);
        avgTimeInMarket = Math.round(totalMarketTime / claimedTasks.length);
    }
    
    // Task status breakdown
    const statusBreakdown = {
        open: tasks.filter(t => t.status === 'open').length,
        claimed: tasks.filter(t => t.status === 'claimed').length,
        'in-progress': tasks.filter(t => t.status === 'in-progress').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        cancelled: tasks.filter(t => t.status === 'cancelled').length
    };
    
    // Most required skills
    const skillFrequency = {};
    tasks.forEach(task => {
        if (task.required_skills && Array.isArray(task.required_skills)) {
            task.required_skills.forEach(skill => {
                skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
            });
        }
    });
    
    const topSkills = Object.entries(skillFrequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([skill, count]) => ({ skill, count }));
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: {
                totalTasks: tasks.length,
                statusBreakdown,
                completionTrend,
                creationTrend,
                avgTimeInMarket,
                topSkills,
                generatedAt: new Date().toISOString()
            }
        })
    };
}

// GET /admin/analytics/employees - Detailed employee analytics
async function getEmployeeAnalytics(companyId) {
    const employeesParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        FilterExpression: '#role = :role',
        ExpressionAttributeNames: {
            '#role': 'role'
        },
        ExpressionAttributeValues: {
            ':companyId': companyId,
            ':role': 'employee'
        }
    };
    
    const employeesResult = await docClient.send(new QueryCommand(employeesParams));
    const employees = employeesResult.Items || [];
    
    // Calculate employee-specific metrics
    const totalEmployees = employees.length;
    const activeEmployees = employees.filter(e => e.status === 'active').length;
    const inactiveEmployees = employees.filter(e => e.status === 'inactive').length;
    
    // Department breakdown
    const departmentBreakdown = {};
    employees.forEach(emp => {
        const dept = emp.department || 'Unassigned';
        departmentBreakdown[dept] = (departmentBreakdown[dept] || 0) + 1;
    });
    
    // Skill layer coverage
    const employeesWithOfficialSkills = employees.filter(e => 
        e.official_skills && e.official_skills.length > 0
    ).length;
    
    const employeesWithSelfDeclared = employees.filter(e => 
        e.self_declared_skills && 
        (e.self_declared_skills.core_skills?.length > 0 || e.self_declared_skills.growth_skills?.length > 0)
    ).length;
    
    const employeesWithAIValidated = employees.filter(e => 
        e.ai_validated_skills && e.ai_validated_skills.length > 0
    ).length;
    
    // Average skills per employee
    const totalOfficialSkills = employees.reduce((sum, e) => 
        sum + (e.official_skills?.length || 0), 0
    );
    const avgSkillsPerEmployee = totalEmployees > 0 
        ? Math.round((totalOfficialSkills / totalEmployees) * 10) / 10 
        : 0;
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: {
                totalEmployees,
                activeEmployees,
                inactiveEmployees,
                departmentBreakdown,
                skillLayerCoverage: {
                    officialSkills: employeesWithOfficialSkills,
                    selfDeclared: employeesWithSelfDeclared,
                    aiValidated: employeesWithAIValidated
                },
                avgSkillsPerEmployee,
                generatedAt: new Date().toISOString()
            }
        })
    };
}

// GET /admin/analytics/skills - Skill distribution and gaps
async function getSkillAnalytics(companyId) {
    const employeesParams = {
        TableName: process.env.DYNAMODB_USERS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        FilterExpression: '#role = :role',
        ExpressionAttributeNames: {
            '#role': 'role'
        },
        ExpressionAttributeValues: {
            ':companyId': companyId,
            ':role': 'employee'
        }
    };
    
    const employeesResult = await docClient.send(new QueryCommand(employeesParams));
    const employees = employeesResult.Items || [];
    
    const tasksParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        ExpressionAttributeValues: {
            ':companyId': companyId
        }
    };
    
    const tasksResult = await docClient.send(new QueryCommand(tasksParams));
    const tasks = tasksResult.Items || [];
    
    // Aggregate all skills from employees
    const employeeSkills = {};
    employees.forEach(emp => {
        if (emp.official_skills) {
            emp.official_skills.forEach(skill => {
                const skillName = skill.name;
                if (!employeeSkills[skillName]) {
                    employeeSkills[skillName] = {
                        count: 0,
                        proficiencies: []
                    };
                }
                employeeSkills[skillName].count++;
                employeeSkills[skillName].proficiencies.push(skill.proficiency);
            });
        }
    });
    
    // Aggregate required skills from tasks
    const requiredSkills = {};
    tasks.forEach(task => {
        if (task.required_skills && Array.isArray(task.required_skills)) {
            task.required_skills.forEach(skill => {
                requiredSkills[skill] = (requiredSkills[skill] || 0) + 1;
            });
        }
    });
    
    // Identify skill gaps (required but not available)
    const skillGaps = [];
    Object.keys(requiredSkills).forEach(skill => {
        if (!employeeSkills[skill] || employeeSkills[skill].count === 0) {
            skillGaps.push({
                skill,
                demandCount: requiredSkills[skill]
            });
        }
    });
    
    // Top skills in organization
    const topSkills = Object.entries(employeeSkills)
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 15)
        .map(([skill, data]) => ({
            skill,
            employeeCount: data.count,
            proficiencies: data.proficiencies
        }));
    
    // Most in-demand skills
    const topDemandSkills = Object.entries(requiredSkills)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([skill, count]) => ({
            skill,
            taskCount: count,
            availableEmployees: employeeSkills[skill]?.count || 0
        }));
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: {
                totalUniqueSkills: Object.keys(employeeSkills).length,
                topSkills,
                skillGaps,
                topDemandSkills,
                generatedAt: new Date().toISOString()
            }
        })
    };
}

// GET /admin/analytics/ai - AI system performance metrics
async function getAIAnalytics(companyId) {
    const tasksParams = {
        TableName: process.env.DYNAMODB_TASKS_TABLE,
        IndexName: 'company_id-index',
        KeyConditionExpression: 'company_id = :companyId',
        ExpressionAttributeValues: {
            ':companyId': companyId
        }
    };
    
    const tasksResult = await docClient.send(new QueryCommand(tasksParams));
    const tasks = tasksResult.Items || [];
    
    // AI assignment metrics
    const aiAssignedTasks = tasks.filter(t => t.assignment_type === 'ai-assigned');
    const selfClaimedTasks = tasks.filter(t => t.assignment_type === 'self-claimed');
    const manuallyAssignedTasks = tasks.filter(t => t.assignment_type === 'manual');
    
    // AI assignment success rate (completed AI-assigned tasks / total AI-assigned)
    const completedAITasks = aiAssignedTasks.filter(t => t.status === 'completed').length;
    const aiSuccessRate = aiAssignedTasks.length > 0
        ? Math.round((completedAITasks / aiAssignedTasks.length) * 100)
        : 0;
    
    // Average feasibility scores
    const tasksWithScores = tasks.filter(t => t.feasibility_score !== null);
    const avgFeasibilityScore = tasksWithScores.length > 0
        ? tasksWithScores.reduce((sum, t) => sum + t.feasibility_score, 0) / tasksWithScores.length
        : 0;
    
    // Feasibility score distribution
    const scoreDistribution = {
        high: tasksWithScores.filter(t => t.feasibility_score >= 0.7).length,
        medium: tasksWithScores.filter(t => t.feasibility_score >= 0.4 && t.feasibility_score < 0.7).length,
        low: tasksWithScores.filter(t => t.feasibility_score < 0.4).length
    };
    
    // Tasks with mentors assigned
    const tasksWithMentors = tasks.filter(t => t.mentor_id !== null).length;
    
    return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({
            success: true,
            data: {
                assignmentBreakdown: {
                    aiAssigned: aiAssignedTasks.length,
                    selfClaimed: selfClaimedTasks.length,
                    manuallyAssigned: manuallyAssignedTasks.length
                },
                aiSuccessRate,
                avgFeasibilityScore: Math.round(avgFeasibilityScore * 100) / 100,
                scoreDistribution,
                tasksWithMentors,
                totalTasksAnalyzed: tasksWithScores.length,
                generatedAt: new Date().toISOString()
            }
        })
    };
}
