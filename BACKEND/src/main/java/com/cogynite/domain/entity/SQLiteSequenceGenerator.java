package com.cogynite.domain.entity;

import jakarta.persistence.Table;
import org.hibernate.engine.spi.SharedSessionContractImplementor;
import org.hibernate.id.IdentifierGenerator;

import java.io.Serializable;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

public class SQLiteSequenceGenerator implements IdentifierGenerator {
    
    // Thread-local counter para IDs temporários na mesma transação
    private static final ThreadLocal<ConcurrentHashMap<String, AtomicLong>> threadLocalCounters = 
        ThreadLocal.withInitial(() -> new ConcurrentHashMap<>());
    
    @Override
    public Serializable generate(SharedSessionContractImplementor session, Object object) {
        String tableName = getTableName(object.getClass());
        String key = tableName + "_" + Thread.currentThread().getId();
        
        // Obter ou criar contador para esta tabela nesta thread
        ConcurrentHashMap<String, AtomicLong> counters = threadLocalCounters.get();
        AtomicLong counter = counters.computeIfAbsent(key, k -> {
            // Inicializar com o próximo ID disponível no banco
            try (Connection connection = session.getJdbcConnectionAccess().obtainConnection();
                 Statement statement = connection.createStatement()) {
                
                // Check if table exists
                String checkTableSql = "SELECT name FROM sqlite_master WHERE type='table' AND name='" + tableName + "'";
                ResultSet tableCheck = statement.executeQuery(checkTableSql);
                
                if (!tableCheck.next()) {
                    // Table doesn't exist yet, start from 1
                    return new AtomicLong(1L);
                }
                
                // Get max ID from table
                String sql = "SELECT COALESCE(MAX(id), 0) FROM " + tableName;
                ResultSet rs = statement.executeQuery(sql);
                
                if (rs.next()) {
                    return new AtomicLong(rs.getLong(1));
                }
            } catch (Exception e) {
                // If any error occurs, start from 1
                return new AtomicLong(1L);
            }
            return new AtomicLong(1L);
        });
        
        // Incrementar e retornar
        return counter.incrementAndGet();
    }
    
    private String getTableName(Class<?> entityClass) {
        Table tableAnnotation = entityClass.getAnnotation(Table.class);
        if (tableAnnotation != null && !tableAnnotation.name().isEmpty()) {
            return tableAnnotation.name();
        }
        // Fallback to class name
        return entityClass.getSimpleName().toLowerCase() + "s";
    }
}
