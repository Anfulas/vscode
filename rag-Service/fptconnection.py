# node version :v20.18.0
# npm version: 10.8.2
import os 
import paramiko
from flask import Flask

app = Flask(__name__)

hostname = ''
port = 22
username = ''
password = ''
remote_base_path = '/home/username/remote_base_path'

def connect_ftp():
    ssh = paramiko.SSHClient()
    ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())

    try:
        ssh.connect(hostname, port, username=username, password=password)
        print("conenction successful")
    except Exception as e:
        print("connection failed")
        return None, None


    try:
        ssh.invoke_shell()
        sftp = ssh.open_sftp()
        print("sftp connection successful")
        return sftp, ssh
    except Exception as e:
        print("sftp connection failed")
        return None, None

def ensure_remote_path(sftp, remote_path):
    try:
        sftp.chdir(remote_path)
    except IOError:
        parent_path = os.path.dirname(remote_path)
        ensure_remote_path(sftp, parent_path)
        sftp.mkdir(remote_path)
        print(f'Created remote directory: {remote_path}')

def sftp_upload(sftp, local_file_path, remote_file_path):
    try:
        remote_dir = os.path.dirname(remote_file_path)
        ensure_remote_path(sftp, remote_dir)

        file_size = os.path.getsize(local_file_path)
        progress = 0

        sftp.put(local_file_path, remote_file_path)
        print(f'Uploaded file: {local_file_path} to {remote_file_path}')

    except Exception as e:
        print(f'Error uploading file: {local_file_path} to {remote_file_path} - {e}')

    return True


def traverse_and_upload(folder_path):
    print("start transfer...")
    sftp, ssh = connect_ftp()
    print('interval file')
    if sftp is None or ssh is None:
        print("connection failed")
        return

    try:
        for root, dirs, files in os.walk(folder_path):
            for file in files:
                local_file_path = os.path.join(root, file)
                remote_file_path = os.path.join(remote_base_path, os.path.relpth(local_file_path,folder_path)).replace('\\', '/')
                sftp_upload(sftp, local_file_path, remote_file_path)

    except Exception as e:
        print(f"Error occurred: {e}")

    print('all files uploaded')
    sftp.close()
    ssh.close()

def upload_file():
    folder_path = '/home/username/folder_path'
    try:
        traverse_and_upload(folder_path)
        return '', 200
    except Exception as e:
        print(f"Error occurred: {e}")
        return '', 500

upload_file()