# The proper term is pseudo_replica_mode, but we use this compatibility alias
# to make the statement usable on server versions 8.0.24 and older.
/*!50530 SET @@SESSION.PSEUDO_SLAVE_MODE=1*/;
/*!50003 SET @OLD_COMPLETION_TYPE=@@COMPLETION_TYPE,COMPLETION_TYPE=0*/;
DELIMITER /*!*/;
mysqlbinlog.exe : mysqlbinlog: File 'E:\GR\CLASS\WEB\MySQL\MySQL Server 8.0\Data\xixi-bin.000069' not found (OS errno 2
 - No such file or directory)
At line:1 char:212
+ ... cover.sql"; & $mysqlbinlog --no-defaults --stop-position=9191 --datab ...
+                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
    + CategoryInfo          : NotSpecified: (mysqlbinlog: Fi...e or directory):String) [], RemoteException
    + FullyQualifiedErrorId : NativeCommandError
 
ERROR: Could not open log file
SET @@SESSION.GTID_NEXT= 'AUTOMATIC' /* added by mysqlbinlog */ /*!*/;
DELIMITER ;
# End of log file
/*!50003 SET COMPLETION_TYPE=@OLD_COMPLETION_TYPE*/;
/*!50530 SET @@SESSION.PSEUDO_SLAVE_MODE=0*/;
